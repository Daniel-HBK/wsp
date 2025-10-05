<?php

namespace App\Services\Scraping;

use App\Models\Task;
use App\Models\TaskItem;
use App\Jobs\ScrapeUrlJob;
use App\Services\UrlProcessor;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ScrapingService
{
    /**
     * Create a new ScrapingService instance.
     */
    public function __construct(
        private UrlProcessor $urlProcessor,
        private ValidationService $validationService
    ) {}

    /**
     * Create a new scraping task with idempotency support
     *
     * @param array $urls
     * @param array $config
     * @return Task
     */
    public function createTask(array $urls, array $config = []): Task
    {
        // Generate or use provided idempotency key
        $idempotencyKey = $config['idempotency_key'] ?? Str::uuid()->toString();

        // Check for existing task
        $existingTask = Task::where('idempotency_key', $idempotencyKey)->first();
        if ($existingTask) {
            Log::info('Returning existing task due to idempotency key', [
                'task_id' => $existingTask->id,
                'idempotency_key' => $idempotencyKey,
            ]);
            return $existingTask;
        }

        // Process URLs (validation, deduplication, normalization)
        $processed = $this->urlProcessor->process($urls);

        if (empty($processed['urls'])) {
            throw new \InvalidArgumentException('No valid URLs provided after processing');
        }

        // Check URL limit
        $maxUrls = config('scraping.limits.max_urls_per_task', 1000);
        if (count($processed['urls']) > $maxUrls) {
            $urlCount = count($processed['urls']);
            throw new \InvalidArgumentException("URL count ({$urlCount}) exceeds limit ({$maxUrls})");
        }

        return DB::transaction(function () use ($processed, $config, $idempotencyKey) {
            // Create parent task
            $task = Task::create([
                'type' => $this->determineType($config),
                'status' => 'pending',
                'payload' => [
                    'urls' => $processed['urls'],
                    'stats' => $processed['stats'],
                    'domains' => $processed['domains'],
                ],
                'config' => array_merge($this->getDefaultConfig(), $config),
                'total_items' => count($processed['urls']),
                'idempotency_key' => $idempotencyKey,
                'request_id' => request()->header('X-Request-ID', Str::uuid()->toString()),
                'trace_id' => Str::uuid()->toString(),
                'max_attempts' => $config['max_retries'] ?? config('scraping.defaults.max_retries', 3),
            ]);

            // Create task items
            foreach ($processed['urls'] as $url) {
                TaskItem::create([
                    'task_id' => $task->id,
                    'item_ref' => $url,
                    'item_hash' => hash('sha256', $url),
                    'status' => 'pending',
                ]);
            }

            Log::info('Created scraping task', [
                'task_id' => $task->id,
                'total_urls' => count($processed['urls']),
                'domains' => array_keys($processed['domains']),
            ]);

            return $task->fresh();
        });
    }

    /**
     * Dispatch scraping jobs to queue
     *
     * @param Task $task
     * @return void
     */
    public function dispatch(Task $task): void
    {
        $task->update([
            'status' => 'running',
            'started_at' => now(),
        ]);

        $config = $task->config;
        $queueName = config('scraping.queue.name', 'scraping');

        // Dispatch all jobs immediately - rate limiting will control actual execution
        $task->items()->where('status', 'pending')->chunk(100, function ($items) use ($queueName) {
            foreach ($items as $item) {
                ScrapeUrlJob::dispatch($item)
                    ->onQueue($queueName);
            }
        });

        Log::info('Dispatched scraping jobs', [
            'task_id' => $task->id,
            'total_jobs' => $task->total_items,
            'queue' => $queueName,
        ]);
    }

    /**
     * Retry failed items
     *
     * @param Task $task
     */
    public function retryFailed(Task $task): int
    {
        $failedItems = $task->items()
            ->where('status', 'failed')
            ->where('attempts', '<', $task->max_attempts)
            ->get();

        if ($failedItems->isEmpty()) {
            return 0;
        }

        $queueName = config('scraping.queue.name', 'scraping');

        // Reset failed items and re-dispatch immediately
        foreach ($failedItems as $item) {
            $item->update([
                'status' => 'pending',
                'error_message' => null,
                'http_status' => null,
            ]);

            // Dispatch without delay - workers will pick them up immediately
            ScrapeUrlJob::dispatch($item)
                ->onQueue($queueName);
        }

        // Recalculate task progress counters to reflect updated item statuses
        $task->recalculateProgress();

        if (in_array($task->status, ['completed', 'failed'])) {
            $task->update([
                'status' => 'running',
                'finished_at' => null,
                'error_message' => null,
            ]);
        }

        Log::info('Retrying failed items', [
            'task_id' => $task->id,
            'retry_count' => $failedItems->count(),
        ]);

        return $failedItems->count();
    }

    /**
     * Cancel a running task
     *
     * @param Task $task
     * @return void
     */
    public function cancel(Task $task): void
    {
        if (!in_array($task->status, ['pending', 'running'])) {
            throw new \InvalidArgumentException("Cannot cancel task with status: {$task->status}");
        }

        DB::transaction(function () use ($task) {
            $task->update([
                'status' => 'cancelled',
                'finished_at' => now(),
            ]);

            // Mark pending items as skipped
            $pendingCount = $task->items()
                ->where('status', 'pending')
                ->count();
            
            $task->items()
                ->where('status', 'pending')
                ->update(['status' => 'skipped']);
            
            // Update skipped counter
            $task->increment('skipped', $pendingCount);
        });

        Log::info('Task cancelled', [
            'task_id' => $task->id,
            'pending_skipped' => $task->items()->where('status', 'skipped')->count(),
        ]);
    }

    /**
     * Calculate exponential backoff with jitter
     *
     * @param int $attempts
     * @return int Delay in seconds
     */
    private function calculateBackoffDelay(int $attempts): int
    {
        $baseDelay = 2; // seconds
        $maxDelay = 300; // 5 minutes

        $delay = min($baseDelay * pow(2, $attempts), $maxDelay);

        // Add jitter (±20%)
        $jitter = rand((int)(-$delay * 0.2), (int)($delay * 0.2));

        return max(0, $delay + $jitter);
    }

    /**
     * Get default configuration
     *
     * @return array
     */
    private function getDefaultConfig(): array
    {
        return [
            'timeout_seconds' => config('scraping.defaults.timeout_seconds', 30),
            'max_retries' => config('scraping.defaults.max_retries', 3),
            'rate_limit_per_minute' => config('scraping.defaults.rate_limit_per_minute', 10),
            'delay_between_jobs_seconds' => config('scraping.defaults.delay_between_jobs_seconds', 2),
            'save_raw_html' => config('scraping.defaults.save_raw_html', false),
            'raw_html_ttl_hours' => config('scraping.defaults.raw_html_ttl_hours', 24),
            'user_agent_rotation' => config('scraping.defaults.user_agent_rotation', true),
        ];
    }

    /**
     * Determine task type from config
     *
     * @param array $config
     * @return string
     */
    private function determineType(array $config): string
    {
        if (isset($config['type'])) {
            return $config['type'];
        }

        // Determine from context
        if (isset($config['file_upload']) && $config['file_upload']) {
            return 'file_upload';
        }

        if (isset($config['single_url']) && $config['single_url']) {
            return 'single_url';
        }

        return 'bulk_scrape';
    }

    /**
     * Get task statistics
     *
     * @param Task $task
     * @return array
     */
    public function getTaskStats(Task $task): array
    {
        return [
            'id' => $task->id,
            'status' => $task->status,
            'type' => $task->type,
            'progress' => [
                'total' => $task->total_items,
                'succeeded' => $task->succeeded,
                'failed' => $task->failed,
                'skipped' => $task->skipped,
                'pending' => $task->pending_count,
                'percent' => $task->progress_percent,
            ],
            'timing' => [
                'created_at' => $task->created_at?->toIso8601String(),
                'started_at' => $task->started_at?->toIso8601String(),
                'finished_at' => $task->finished_at?->toIso8601String(),
                'duration_seconds' => $task->started_at && $task->finished_at
                    ? $task->finished_at->diffInSeconds($task->started_at)
                    : null,
            ],
            'result_summary' => $task->result_summary,
        ];
    }

    /**
     * Clean up old tasks
     *
     * @param int $olderThanDays
     * @return int Number of tasks deleted
     */
    public function cleanup(int $olderThanDays = null): int
    {
        $olderThanDays = $olderThanDays ?? config('scraping.retention.completed_tasks_days', 180);

        return Task::where('status', 'completed')
            ->where('created_at', '<', now()->subDays($olderThanDays))
            ->delete();
    }
}

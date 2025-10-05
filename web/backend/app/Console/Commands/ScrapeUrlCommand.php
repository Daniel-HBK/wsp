<?php

namespace App\Console\Commands;

use App\Services\Scraping\ScrapingService;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

class ScrapeUrlCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'scrape:url 
                            {url : The URL to scrape}
                            {--async : Run asynchronously in queue}
                            {--timeout=30 : Request timeout in seconds}
                            {--rate-limit=10 : Requests per minute}
                            {--max-retries=3 : Maximum retry attempts}
                            {--save-html : Save raw HTML for debugging}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Scrape a single product URL';

    /**
     * Execute the console command.
     */
    public function handle(ScrapingService $scrapingService): int
    {
        $url = $this->argument('url');
        
        $this->info("🚀 Scraping URL: {$url}");
        $this->newLine();
        
        $config = [
            'idempotency_key' => Str::uuid()->toString(),
            'timeout_seconds' => (int) $this->option('timeout'),
            'rate_limit_per_minute' => (int) $this->option('rate-limit'),
            'max_retries' => (int) $this->option('max-retries'),
            'save_raw_html' => $this->option('save-html'),
            'type' => 'single_url',
        ];
        
        try {
            // Create task
            $task = $scrapingService->createTask([$url], $config);
            
            $this->info("✓ Task created: #{$task->id}");
            $this->line("  Request ID: {$task->request_id}");
            $this->line("  Trace ID: {$task->trace_id}");
            $this->newLine();
            
            // Dispatch to queue
            if ($this->option('async')) {
                $scrapingService->dispatch($task);
                
                $this->info("✓ Job dispatched to queue");
                $this->line("  Check status with: php artisan scrape:status {$task->id}");
                
                return self::SUCCESS;
            }
            
            // Run synchronously (wait for completion)
            $this->info("⏳ Processing...");
            $scrapingService->dispatch($task);
            
            // Poll for completion
            $progressBar = $this->output->createProgressBar($task->total_items);
            $progressBar->start();
            
            $lastCompleted = 0;
            while ($task->refresh()->status === 'running') {
                $completed = $task->succeeded + $task->failed + $task->skipped;
                $progressBar->advance($completed - $lastCompleted);
                $lastCompleted = $completed;
                
                sleep(2);
            }
            
            $progressBar->finish();
            $this->newLine(2);
            
            // Show results
            if ($task->status === 'completed') {
                $this->info("✓ Scraping completed successfully!");
                $this->newLine();
                
                $this->table(
                    ['Metric', 'Value'],
                    [
                        ['Total URLs', $task->total_items],
                        ['Succeeded', $task->succeeded],
                        ['Failed', $task->failed],
                        ['Success Rate', $task->success_rate . '%'],
                        ['Duration', $this->formatDuration($task->started_at, $task->finished_at)],
                    ]
                );
                
                if ($task->succeeded > 0) {
                    $this->newLine();
                    $this->info("View scraped products:");
                    $this->line("  Product ID: {$task->items()->where('status', 'success')->first()?->product_id}");
                }
                
                return self::SUCCESS;
            } else {
                $this->error("✗ Scraping failed: {$task->error_message}");
                return self::FAILURE;
            }
            
        } catch (\Exception $e) {
            $this->error("✗ Error: {$e->getMessage()}");
            return self::FAILURE;
        }
    }

    /**
     * Format duration between two timestamps
     *
     * @param \Carbon\Carbon $start
     * @param \Carbon\Carbon $end
     * @return string
     */
    private function formatDuration($start, $end): string
    {
        if (!$start || !$end) {
            return 'N/A';
        }

        $seconds = $end->diffInSeconds($start);
        
        if ($seconds < 60) {
            return "{$seconds}s";
        }
        
        $minutes = floor($seconds / 60);
        $remainingSeconds = $seconds % 60;
        
        if ($minutes < 60) {
            return "{$minutes}m {$remainingSeconds}s";
        }
        
        $hours = floor($minutes / 60);
        $remainingMinutes = $minutes % 60;
        
        return "{$hours}h {$remainingMinutes}m";
    }
}

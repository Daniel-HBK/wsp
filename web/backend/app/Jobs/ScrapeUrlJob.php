<?php

namespace App\Jobs;

use App\Models\TaskItem;
use App\Models\Product;
use App\Jobs\Middleware\{SkipIfTaskCancelled, RateLimitScraping};
use App\Services\Scraping\{
    ProxyService,
    ParserService,
    ValidationService,
    RateLimitService
};
use App\Exceptions\{RateLimitException, ParsingException};
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class ScrapeUrlJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * The number of times the job may be attempted.
     *
     * @var int
     */
    public $tries;

    /**
     * The number of seconds the job can run before timing out.
     *
     * @var int
     */
    public $timeout;

    /**
     * The backoff strategy for the job.
     *
     * @var array
     */
    public $backoff;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public TaskItem $taskItem
    ) {
        // Use task-specific max_retries if set, otherwise use global config
        $taskMaxRetries = $taskItem->task->config['max_retries'] ?? null;
        $this->tries = $taskMaxRetries !== null
            ? $taskMaxRetries + 1  // +1 because tries includes the initial attempt
            : config('scraping.queue.max_tries', 3);

        $this->timeout = config('scraping.queue.timeout', 60);
        $this->backoff = config('scraping.queue.backoff', [5, 15, 30]);
    }

    /**
     * Get the middleware the job should pass through.
     *
     * @return array
     */
    public function middleware(): array
    {
        return [
            new SkipIfTaskCancelled,
            new RateLimitScraping,
        ];
    }

    /**
     * Execute the job.
     */
    public function handle(
        ProxyService $proxyService,
        ParserService $parserService,
        ValidationService $validationService,
        RateLimitService $rateLimitService
    ): void {
        // Set memory limit for this job
        $memoryLimit = config('scraping.parsing.memory_limit', '256M');
        ini_set('memory_limit', $memoryLimit);

        $startTime = microtime(true);
        $memoryStart = memory_get_usage(true);

        try {
            // Update status to processing
            $this->taskItem->update([
                'status' => 'processing',
                'attempts' => $this->taskItem->attempts + 1,
            ]);

            $url = $this->taskItem->item_ref;
            $config = $this->taskItem->task->config;

            // Check rate limit
            $rateLimitService->checkLimit($url, $config['rate_limit_per_minute'] ?? 10);

            // Get user-agent
            $userAgent = $proxyService->getUserAgent();

            // Detect language from URL and set appropriate Accept-Language header
            $acceptLanguage = $this->detectLanguageFromUrl($url);

            // Make HTTP request
            $response = Http::timeout($config['timeout_seconds'] ?? 30)
                ->withHeaders([
                    'User-Agent' => $userAgent,
                    'Accept' => 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                    'Accept-Language' => $acceptLanguage,
                ])
                ->get($url);

            // Increment rate limit counter
            $rateLimitService->increment($url);

            if (!$response->successful()) {
                throw new \Exception("HTTP {$response->status()}: {$response->body()}");
            }

            // Parse HTML
            $htmlBody = $response->body();
            $htmlSizeMb = strlen($htmlBody) / 1024 / 1024;

            // Log HTML size and snippet for debugging parse failures
            if ($htmlSizeMb < 0.01) {
                Log::warning('Suspiciously small HTML response', [
                    'task_id' => $this->taskItem->task_id,
                    'url' => $url,
                    'html_size_bytes' => strlen($htmlBody),
                    'html_snippet' => substr($htmlBody, 0, 200),
                ]);
            }

            $productData = $parserService->parseProduct($htmlBody, $url);

            // Clear HTML from memory immediately after parsing
            unset($htmlBody);

            // Add source URL and domain
            $productData['source_url'] = $url;
            $productData['domain'] = parse_url($url, PHP_URL_HOST);
            $productData['canonical_url'] = $validationService->normalizeUrl($url);

            // Extract currency if not present
            if (!isset($productData['currency'])) {
                $productData['currency'] = 'EGP';
            }

            // Validate data
            $validation = $validationService->validate($productData);

            // Generate content hash for deduplication
            $contentHash = $validationService->generateContentHash($productData);

            // Save product with race condition handling (even if validation failed)
            $product = $this->saveProductSafely($contentHash, $productData, $validation);

            // Track if this is a duplicate
            $isDuplicate = $product->wasRecentlyCreated === false;

            // If product already existed, increment scrape count
            if ($isDuplicate) {
                $product->incrementScrapeCount();
            }

            // Optionally save raw HTML
            $rawHtml = null;
            $rawHtmlExpiresAt = null;

            if ($config['save_raw_html'] ?? false) {
                $rawHtml = $response->body();
                $rawHtmlExpiresAt = now()->addHours($config['raw_html_ttl_hours'] ?? 24);
            }

            // Calculate latency and memory usage
            $latency = (int) ((microtime(true) - $startTime) * 1000);
            $memoryEnd = memory_get_usage(true);
            $memoryUsedMb = ($memoryEnd - $memoryStart) / 1024 / 1024;
            $memoryPeakMb = memory_get_peak_usage(true) / 1024 / 1024;

            // Update task item
            $this->taskItem->update([
                'status' => 'success',
                'product_id' => $product->id,
                'latency_ms' => $latency,
                'http_status' => $response->status(),
                'raw_html' => $rawHtml,
                'raw_html_expires_at' => $rawHtmlExpiresAt,
                'processed_at' => now(),
                'error_message' => null,
                'error_type' => null,
                'metadata' => [
                    'is_duplicate' => $isDuplicate,
                    'scrape_count' => $product->scrape_count,
                    'is_valid' => $validation['is_valid'],
                    'validation_errors' => $validation['is_valid'] ? [] : $validation['errors'],
                    'quality_score' => $validation['quality_score'],
                ],
            ]);

            // Update task progress
            $this->updateTaskProgress('succeeded');

            // Log with validation status
            $logData = [
                'task_id' => $this->taskItem->task_id,
                'url' => $url,
                'product_id' => $product->id,
                'is_valid' => $validation['is_valid'],
                'quality_score' => $validation['quality_score'],
                'latency_ms' => $latency,
                'html_size_mb' => round($htmlSizeMb, 2),
                'memory_used_mb' => round($memoryUsedMb, 2),
                'memory_peak_mb' => round($memoryPeakMb, 2),
            ];

            if (!$validation['is_valid']) {
                $logData['validation_errors'] = $validation['errors'];
                $logData['message'] = 'Product scraped but marked as invalid: ' . implode(', ', $validation['errors']);
                Log::warning("Invalid product scraped", $logData);
            } elseif ($isDuplicate) {
                $logData['scrape_count'] = $product->scrape_count;
                $logData['message'] = 'Product already exists in database, scrape count incremented';
                Log::info("Duplicate product detected and updated", $logData);
            } else {
                $logData['message'] = 'New product created in database';
                Log::info("New product scraped successfully", $logData);
            }
        } catch (RateLimitException $e) {
            $this->handleFailure($e, 'rate_limit', $startTime);

            // Re-throw to retry later
            $this->release(60); // Retry after 1 minute

        } catch (ParsingException $e) {
            $this->handleFailure($e, 'parse_error', $startTime, $response ?? null);

            // Don't retry parsing errors - mark as failed immediately
            $this->fail($e);
        } catch (\Illuminate\Http\Client\ConnectionException $e) {
            // Connection/timeout errors - these are usually network issues
            $this->handleFailure($e, 'connection_error', $startTime);

            // Mark as failed immediately - retrying won't help with bot detection
            $this->fail($e);
        } catch (\Exception $e) {
            $this->handleFailure($e, 'unknown', $startTime);

            // Let Laravel handle retry logic for other exceptions
            throw $e;
        }
    }

    /**
     * Handle job failure
     */
    public function failed(\Throwable $exception): void
    {
        // Update task item status
        $this->taskItem->update([
            'status' => 'failed',
            'error_message' => $exception->getMessage(),
            'error_type' => $this->getErrorType($exception),
        ]);

        // Update task progress (this will complete the task if all items are done)
        $this->updateTaskProgress('failed');

        Log::error("Scraping job failed permanently", [
            'task_id' => $this->taskItem->task_id,
            'url' => $this->taskItem->item_ref,
            'error' => $exception->getMessage(),
            'error_type' => $this->getErrorType($exception),
            'attempts' => $this->taskItem->attempts,
        ]);
    }

    /**
     * Handle temporary failure
     */
    private function handleFailure(\Throwable $e, string $errorType, float $startTime, $response = null): void
    {
        $latency = (int) ((microtime(true) - $startTime) * 1000);

        $updateData = [
            'status' => 'failed',
            'error_message' => $e->getMessage(),
            'error_type' => $errorType,
            'latency_ms' => $latency,
        ];

        // If parsing exception with product_id, save the product reference
        if ($e instanceof ParsingException && $e->getProductId()) {
            $updateData['product_id'] = $e->getProductId();
        }

        $this->taskItem->update($updateData);

        $logData = [
            'task_id' => $this->taskItem->task_id,
            'url' => $this->taskItem->item_ref,
            'error' => $e->getMessage(),
            'error_type' => $errorType,
            'attempts' => $this->taskItem->attempts,
            'product_id' => $e instanceof ParsingException ? $e->getProductId() : null,
        ];

        // Add debugging info for parse errors
        if ($errorType === 'parse_error' && $response) {
            $htmlBody = $response->body();
            $logData['html_size_bytes'] = strlen($htmlBody);
            $logData['html_snippet'] = substr($htmlBody, 0, 500);
            $logData['http_status'] = $response->status();
        }

        Log::warning("Scraping attempt failed", $logData);
    }

    /**
     * Detect language from URL and return appropriate Accept-Language header
     */
    private function detectLanguageFromUrl(string $url): string
    {
        // Check for common language patterns in URLs
        if (preg_match('#/(ar|ar-[A-Z]{2})/#', $url) || preg_match('#\.ar/#', $url)) {
            return 'ar,ar-EG;q=0.9,en-US;q=0.8,en;q=0.7';
        }

        if (preg_match('#/(fr|fr-[A-Z]{2})/#', $url)) {
            return 'fr,fr-FR;q=0.9,en-US;q=0.8,en;q=0.7';
        }

        if (preg_match('#/(de|de-[A-Z]{2})/#', $url)) {
            return 'de,de-DE;q=0.9,en-US;q=0.8,en;q=0.7';
        }

        if (preg_match('#/(es|es-[A-Z]{2})/#', $url)) {
            return 'es,es-ES;q=0.9,en-US;q=0.8,en;q=0.7';
        }

        // Default to English
        return 'en-US,en;q=0.9';
    }

    /**
     * Update parent task progress
     */
    private function updateTaskProgress(string $result): void
    {
        $task = $this->taskItem->task;

        // Increment the counter (updates database)
        $task->increment($result);

        // CRITICAL FIX: Refresh model to get fresh data from DB after increment
        // This prevents race conditions when multiple jobs complete simultaneously
        $task->refresh();

        // Calculate progress percentage with fresh data
        $total = $task->total_items;
        $completed = $task->succeeded + $task->failed + $task->skipped;
        $progress = $total > 0 ? ($completed / $total) * 100 : 0;

        // Check if task is complete (now using fresh data)
        if ($completed >= $total) {
            // Don't override cancelled status
            if ($task->status !== 'cancelled') {
                $task->update([
                    'status' => 'completed',
                    'finished_at' => now(),
                    'progress_percent' => 100, // Always 100% when complete
                    'result_summary' => [
                        'total' => $total,
                        'succeeded' => $task->succeeded,
                        'failed' => $task->failed,
                        'skipped' => $task->skipped,
                        'success_rate' => $total > 0 ? round(($task->succeeded / $total) * 100, 2) : 0,
                    ],
                ]);

                Log::info("Task completed", [
                    'task_id' => $task->id,
                    'succeeded' => $task->succeeded,
                    'failed' => $task->failed,
                    'skipped' => $task->skipped,
                    'total' => $total,
                ]);
            }
        } else {
            // Update progress only if not complete
            $task->update(['progress_percent' => round($progress, 2)]);
        }
    }

    /**
     * Determine error type from exception
     */
    private function getErrorType(\Throwable $e): string
    {
        return match (true) {
            $e instanceof RateLimitException => 'rate_limit',
            $e instanceof ParsingException => 'parse_error',
            $e instanceof \Illuminate\Http\Client\ConnectionException => 'connection_error',
            $e instanceof \Illuminate\Http\Client\RequestException => 'http_error',
            str_contains($e->getMessage(), 'timeout') => 'timeout',
            str_contains($e->getMessage(), '404') => 'not_found',
            str_contains($e->getMessage(), '503') => 'service_unavailable',
            default => 'unknown',
        };
    }

    /**
     * Save product safely with race condition handling
     * Handles duplicate key violations on canonical_url and content_hash
     *
     * @param string $contentHash
     * @param array $productData
     * @param array $validation
     * @return Product
     */
    private function saveProductSafely(string $contentHash, array $productData, array $validation): Product
    {
        $attributes = [
            'title' => $productData['title'] ?? null,
            'price' => $productData['price'] ?? null,
            'currency' => $productData['currency'] ?? 'EGP',
            'image_url' => $productData['image_url'] ?? null,
            'source_url' => $productData['source_url'],
            'canonical_url' => $productData['canonical_url'],
            'domain' => $productData['domain'],
            'quality_score' => $validation['quality_score'],
            'validation_errors' => array_merge($validation['errors'], $validation['warnings']),
            'is_valid' => $validation['is_valid'],
            'scraped_at' => now(),
        ];

        try {
            // Try to create/update by content_hash
            return DB::transaction(function () use ($contentHash, $attributes) {
                return Product::updateOrCreate(
                    ['content_hash' => $contentHash],
                    $attributes
                );
            });
        } catch (\Illuminate\Database\QueryException $e) {
            // Check if it's a duplicate key error
            if ($e->getCode() == 23000 || str_contains($e->getMessage(), 'Duplicate entry')) {
                // Try to find by canonical_url (likely the conflicting unique key)
                $product = Product::where('canonical_url', $productData['canonical_url'])->first();

                if ($product) {
                    // Update existing product
                    $product->update(array_merge($attributes, [
                        'content_hash' => $contentHash,
                    ]));
                    return $product;
                }

                // If still not found, try by content_hash (rare edge case)
                $product = Product::where('content_hash', $contentHash)->first();
                if ($product) {
                    $product->update($attributes);
                    return $product;
                }

                // Last resort: log and re-throw
                Log::error('Failed to save product after duplicate key handling', [
                    'content_hash' => $contentHash,
                    'canonical_url' => $productData['canonical_url'],
                    'error' => $e->getMessage(),
                ]);
                throw $e;
            }

            // If it's not a duplicate key error, re-throw
            throw $e;
        }
    }

    /**
     * Get the tags that should be assigned to the job.
     *
     * @return array<int, string>
     */
    public function tags(): array
    {
        return [
            'scraping',
            'task:' . $this->taskItem->task_id,
            'domain:' . parse_url($this->taskItem->item_ref, PHP_URL_HOST),
        ];
    }
}

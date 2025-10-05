<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ScrapingRequest;
use App\Http\Resources\TaskResource;
use App\Services\Scraping\ScrapingService;
use App\Services\UrlProcessor;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ScrapingController extends Controller
{
    /**
     * Create a new controller instance.
     */
    public function __construct(
        private ScrapingService $scrapingService,
        private UrlProcessor $urlProcessor
    ) {}

    /**
     * Create new scraping task
     * 
     * POST /api/v1/scrape
     *
     * @param ScrapingRequest $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(ScrapingRequest $request)
    {
        try {
            $urls = $this->extractUrls($request);
            
            if (empty($urls)) {
                return response()->json([
                    'error' => __('messages.no_valid_urls'),
                    'message' => __('messages.provide_one_url'),
                ], 422);
            }

            $config = [
                'idempotency_key' => $request->input('idempotency_key', Str::uuid()->toString()),
                'timeout_seconds' => $request->input('timeout', config('scraping.defaults.timeout_seconds', 30)),
                'rate_limit_per_minute' => $request->input('rate_limit', config('scraping.defaults.rate_limit_per_minute', 10)),
                'max_retries' => $request->input('max_retries', config('scraping.defaults.max_retries', 3)),
                'delay_between_jobs_seconds' => $request->input('delay', config('scraping.defaults.delay_between_jobs_seconds', 2)),
                'save_raw_html' => $request->boolean('save_raw_html', false),
                'raw_html_ttl_hours' => $request->input('raw_html_ttl', config('scraping.defaults.raw_html_ttl_hours', 24)),
                'type' => $this->determineTaskType($request),
            ];
            
            // Create task
            $task = $this->scrapingService->createTask($urls, $config);
            
            // Dispatch to queue
            $this->scrapingService->dispatch($task);
            
            return (new TaskResource($task))
                ->response()
                ->setStatusCode(201);
            
        } catch (\InvalidArgumentException $e) {
            return response()->json([
                'error' => __('messages.validation_error'),
                'message' => $e->getMessage(),
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'error' => __('messages.internal_server_error'),
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Extract URLs from request (handles multiple input methods)
     *
     * @param Request $request
     * @return array
     */
    private function extractUrls(Request $request): array
    {
        // Single URL
        if ($request->has('url')) {
            return [$request->input('url')];
        }
        
        // Bulk URLs (array)
        if ($request->has('urls') && is_array($request->input('urls'))) {
            return $request->input('urls');
        }
        
        // File upload
        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $content = file_get_contents($file->getRealPath());
            $extension = $file->getClientOriginalExtension();
            
            try {
                return $this->urlProcessor->parseFile($content, $extension);
            } catch (\InvalidArgumentException $e) {
                throw new \InvalidArgumentException(__('messages.invalid_file_format') . ': ' . $e->getMessage());
            }
        }
        
        return [];
    }

    /**
     * Determine task type from request
     *
     * @param Request $request
     * @return string
     */
    private function determineTaskType(Request $request): string
    {
        if ($request->hasFile('file')) {
            return 'file_upload';
        }

        if ($request->has('url')) {
            return 'single_url';
        }

        return 'bulk_scrape';
    }
}

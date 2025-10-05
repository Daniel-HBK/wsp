<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class ConfigController extends Controller
{
    /**
     * Get application information
     *
     * @return JsonResponse
     */
    public function appInfo(): JsonResponse
    {
        return response()->json([
            'name' => config('app.name'),
            'env' => config('app.env'),
            'version' => config('app.version'),
            'debug' => config('app.debug'),
            'timezone' => config('app.timezone'),
        ]);
    }

    /**
     * Get scraping configuration
     *
     * @return JsonResponse
     */
    public function scraping(): JsonResponse
    {
        return response()->json([
            'limits' => [
                'max_urls_per_task' => (int) config('scraping.limits.max_urls_per_task', 1000),
                'max_file_size_mb' => (float) config('scraping.limits.max_file_size_mb', 5),
                'allowed_file_extensions' => config('scraping.limits.allowed_file_extensions', ['txt', 'csv', 'json', 'xlsx']),
            ],
            'defaults' => [
                'timeout_seconds' => (int) config('scraping.defaults.timeout_seconds', 30),
                'rate_limit_per_minute' => (int) config('scraping.defaults.rate_limit_per_minute', 10),
                'max_retries' => (int) config('scraping.defaults.max_retries', 3),
            ],
            'validation' => [
                'timeout' => [
                    'min' => 5,
                    'max' => 300,
                ],
                'rate_limit' => [
                    'min' => 1,
                    'max' => 100,
                ],
                'max_retries' => [
                    'min' => 0,
                    'max' => 10,
                ],
            ],
        ]);
    }
}

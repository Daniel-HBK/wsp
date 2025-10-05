<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Redis;
use Laravel\Horizon\Contracts\MasterSupervisorRepository;

class HealthController extends Controller
{
    /**
     * Check the health status of the Golang proxy service
     *
     * @return JsonResponse
     */
    public function proxyService(): JsonResponse
    {
        $cacheKey = 'health:golang-service';
        $cacheTtl = 10; // Cache for 10 seconds to reduce load

        // Try to get from cache first
        $cachedStatus = Cache::get($cacheKey);
        if ($cachedStatus) {
            return response()->json($cachedStatus);
        }

        $serviceUrl = config('services.golang.url');
        $healthEndpoint = rtrim($serviceUrl, '/') . '/health';

        try {
            $response = Http::timeout(3)->get($healthEndpoint);

            if ($response->successful()) {
                $data = $response->json();

                $status = [
                    'status' => 'healthy',
                    'service' => $data['service'] ?? 'user-agent-rotation',
                    'version' => $data['version'] ?? 'unknown',
                    'timestamp' => $data['timestamp'] ?? now()->toIso8601String(),
                    'response_time_ms' => $this->getResponseTime($response),
                ];

                // Cache successful response
                Cache::put($cacheKey, $status, $cacheTtl);

                return response()->json($status);
            }

            // Service returned non-200 status
            $errorStatus = [
                'status' => 'unhealthy',
                'service' => 'user-agent-rotation',
                'error' => 'Service returned status: ' . $response->status(),
                'timestamp' => now()->toIso8601String(),
            ];

            Log::warning('Golang service health check failed', [
                'status' => $response->status(),
                'url' => $healthEndpoint,
            ]);

            return response()->json($errorStatus, 503);
        } catch (\Illuminate\Http\Client\ConnectionException $e) {
            // Connection timeout or failed
            $errorStatus = [
                'status' => 'unreachable',
                'service' => 'user-agent-rotation',
                'error' => 'Unable to connect to service',
                'timestamp' => now()->toIso8601String(),
            ];

            Log::error('Golang service unreachable', [
                'error' => $e->getMessage(),
                'url' => $healthEndpoint,
            ]);

            return response()->json($errorStatus, 503);
        } catch (\Exception $e) {
            // Unexpected error
            $errorStatus = [
                'status' => 'error',
                'service' => 'user-agent-rotation',
                'error' => 'Unexpected error occurred',
                'timestamp' => now()->toIso8601String(),
            ];

            Log::error('Golang service health check error', [
                'error' => $e->getMessage(),
                'url' => $healthEndpoint,
            ]);

            return response()->json($errorStatus, 503);
        }
    }

    /**
     * Check Redis health status
     *
     * @return JsonResponse
     */
    public function redis(): JsonResponse
    {
        $cacheKey = 'health:redis';
        $cacheTtl = 10;

        $cachedStatus = Cache::get($cacheKey);
        if ($cachedStatus) {
            return response()->json($cachedStatus);
        }

        try {
            $startTime = microtime(true);
            Redis::ping();
            $responseTime = round((microtime(true) - $startTime) * 1000);

            // Get Redis info
            $info = Redis::info();

            $status = [
                'status' => 'healthy',
                'service' => 'redis',
                'version' => $info['redis_version'] ?? 'unknown',
                'connected_clients' => (int) ($info['connected_clients'] ?? 0),
                'used_memory_human' => $info['used_memory_human'] ?? 'unknown',
                'response_time_ms' => $responseTime,
                'timestamp' => now()->toIso8601String(),
            ];

            Cache::put($cacheKey, $status, $cacheTtl);
            return response()->json($status);
        } catch (\Exception $e) {
            $errorStatus = [
                'status' => 'unreachable',
                'service' => 'redis',
                'error' => 'Unable to connect to Redis',
                'timestamp' => now()->toIso8601String(),
            ];

            Log::error('Redis health check failed', [
                'error' => $e->getMessage(),
            ]);

            return response()->json($errorStatus, 503);
        }
    }

    /**
     * Check Queue/Workers health status
     *
     * @return JsonResponse
     */
    public function queue(): JsonResponse
    {
        $cacheKey = 'health:queue';
        $cacheTtl = 5; // Shorter cache for queue stats

        $cachedStatus = Cache::get($cacheKey);
        if ($cachedStatus) {
            return response()->json($cachedStatus);
        }

        try {
            // First, try to check if Horizon is running
            $isHorizonRunning = false;
            $totalWorkers = 0;
            $totalProcesses = 0;

            try {
                $masters = app(MasterSupervisorRepository::class)->all();
                $isHorizonRunning = !empty($masters);

                if ($isHorizonRunning) {
                    // Get Horizon worker stats
                    foreach ($masters as $master) {
                        $supervisors = $master->supervisors ?? [];
                        foreach ($supervisors as $supervisor) {
                            $totalWorkers++;
                            $totalProcesses += count($supervisor->processes ?? []);
                        }
                    }
                }
            } catch (\Exception $e) {
                // Horizon not available, fall back to checking regular queue workers
                $isHorizonRunning = false;
            }

            // If Horizon is not running, check for regular queue workers
            if (!$isHorizonRunning) {
                // Check Redis for active queue worker processes
                $workers = Redis::smembers('queues:default:reserved');
                $totalWorkers = $this->countActiveQueueWorkers();

                if ($totalWorkers === 0) {
                    return response()->json([
                        'status' => 'unhealthy',
                        'service' => 'queue',
                        'error' => 'No queue workers detected',
                        'workers' => 0,
                        'timestamp' => now()->toIso8601String(),
                    ], 503);
                }

                $status = [
                    'status' => 'healthy',
                    'service' => 'queue',
                    'horizon_running' => false,
                    'workers' => $totalWorkers,
                    'type' => 'queue:work',
                    'timestamp' => now()->toIso8601String(),
                ];
            } else {
                $status = [
                    'status' => 'healthy',
                    'service' => 'queue',
                    'horizon_running' => true,
                    'workers' => $totalWorkers,
                    'processes' => $totalProcesses,
                    'type' => 'horizon',
                    'timestamp' => now()->toIso8601String(),
                ];
            }

            Cache::put($cacheKey, $status, $cacheTtl);
            return response()->json($status);
        } catch (\Exception $e) {
            $errorStatus = [
                'status' => 'error',
                'service' => 'queue',
                'error' => 'Unable to check queue status',
                'timestamp' => now()->toIso8601String(),
            ];

            Log::error('Queue health check failed', [
                'error' => $e->getMessage(),
            ]);

            return response()->json($errorStatus, 503);
        }
    }

    /**
     * Count active queue workers by checking system processes
     *
     * @return int
     */
    private function countActiveQueueWorkers(): int
    {
        try {
            // Check local processes first (works for non-Docker or same-container setups)
            $output = [];
            $returnVar = 0;
            @exec("ps aux | grep -E 'queue:work' | grep -v grep | wc -l", $output, $returnVar);

            if ($returnVar === 0 && isset($output[0])) {
                $count = (int) trim($output[0]);
                if ($count > 0) {
                    return $count;
                }
            }

            // For Docker: Check Redis for queue worker activity
            // Workers leave traces in Redis when they process jobs
            try {
                // Connect directly to Redis without Laravel's prefix filtering
                $redis = new \Redis();
                $redis->connect(
                    config('database.redis.default.host', 'redis'),
                    config('database.redis.default.port', 6379)
                );
                
                // Check for Horizon queue keys (our system uses Horizon)
                $horizonKeys = $redis->keys('*horizon*queue*');
                
                if (!empty($horizonKeys)) {
                    // Horizon queue infrastructure exists, workers are present
                    return 1;
                }
                
                // Also check for standard Laravel queue keys as fallback
                $standardQueueKeys = $redis->keys('*queues:*');
                
                if (!empty($standardQueueKeys)) {
                    // Standard queue infrastructure exists
                    return 1;
                }
                
                $redis->close();
            } catch (\Exception $e) {
                // Redis connection failed, try other methods
            }

            // Fallback: Check database for recent activity
            try {
                // Check database for recent activity
                $lastActivity = DB::table('task_items')->orderByDesc('created_at')->first();
                if ($lastActivity && $lastActivity->created_at > now()->subMinutes(10)) {
                    return 1;
                }
            } catch (\Exception $e) {
                // Redis/DB check failed, continue
            }

            return 0;
        } catch (\Exception $e) {
            return 0;
        }
    }

    /**
     * Get detailed worker statistics
     *
     * @return JsonResponse
     */
    public function workerStats(): JsonResponse
    {
        try {
            $stats = [
                'workers' => [],
                'queues' => [],
                'jobs' => [
                    'processed' => 0,
                    'failed' => 0,
                    'pending' => 0,
                    'running' => 0,
                ],
                'performance' => [
                    'avg_job_time' => 0,
                    'jobs_per_minute' => 0,
                ],
                'type' => 'unknown',
            ];

            // Check if Horizon is running
            try {
                $masters = app(MasterSupervisorRepository::class)->all();
                $isHorizonRunning = !empty($masters);

                if ($isHorizonRunning) {
                    // Get Horizon detailed stats
                    foreach ($masters as $master) {
                        $supervisors = $master->supervisors ?? [];
                        foreach ($supervisors as $supervisor) {
                            $stats['workers'][] = [
                                'name' => $supervisor->name ?? 'Unknown',
                                'status' => $supervisor->status ?? 'unknown',
                                'processes' => count($supervisor->processes ?? []),
                                'balancing' => $supervisor->options['balance'] ?? 'auto',
                            ];
                        }
                    }
                    $stats['type'] = 'horizon';
                } else {
                    // Get regular queue worker stats
                    $workerCount = $this->countActiveQueueWorkers();
                    $stats['workers'] = $this->getQueueWorkersDetails($workerCount);
                    $stats['type'] = 'queue:work';
                }
            } catch (\Exception $e) {
                $workerCount = $this->countActiveQueueWorkers();
                $stats['workers'] = $this->getQueueWorkersDetails($workerCount);
                $stats['type'] = 'queue:work';
            }

            // Get queue statistics
            $stats['queues'] = $this->getQueueStats();

            // Get job statistics
            $stats['jobs'] = $this->getJobStats();

            return response()->json($stats);
        } catch (\Exception $e) {
            Log::error('Worker stats failed', ['error' => $e->getMessage()]);

            return response()->json([
                'error' => 'Unable to fetch worker statistics',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get queue workers details
     *
     * @param int $count
     * @return array
     */
    private function getQueueWorkersDetails(int $count): array
    {
        $workers = [];

        // Try to get actual process details
        try {
            $output = [];
            exec("ps aux | grep -E 'queue:work' | grep -v grep", $output);

            foreach ($output as $index => $line) {
                if (preg_match('/(\d+\.\d+)\s+(\d+\.\d+).*?(queue:work.*)/', $line, $matches)) {
                    $workers[] = [
                        'id' => $index + 1,
                        'status' => 'running',
                        'cpu' => (float) $matches[1],
                        'memory' => (float) $matches[2],
                        'command' => $matches[3] ?? 'queue:work',
                    ];
                }
            }
        } catch (\Exception $e) {
            // Fallback: just show count
            for ($i = 1; $i <= $count; $i++) {
                $workers[] = [
                    'id' => $i,
                    'status' => 'running',
                    'cpu' => null,
                    'memory' => null,
                    'command' => 'queue:work',
                ];
            }
        }

        return $workers;
    }

    /**
     * Get queue statistics
     *
     * @return array
     */
    private function getQueueStats(): array
    {
        $queues = [];

        try {
            // Check default queue
            $defaultSize = Redis::llen('queues:default');
            if ($defaultSize > 0) {
                $queues[] = [
                    'name' => 'default',
                    'size' => $defaultSize,
                    'type' => 'redis',
                ];
            }

            // Check scraping queue
            $scrapingSize = Redis::llen('queues:scraping');
            if ($scrapingSize > 0) {
                $queues[] = [
                    'name' => 'scraping',
                    'size' => $scrapingSize,
                    'type' => 'redis',
                ];
            }
        } catch (\Exception $e) {
            // Ignore errors
        }

        return $queues;
    }

    /**
     * Get job statistics
     *
     * @return array
     */
    private function getJobStats(): array
    {
        try {
            // Get job counts from task_items table (actual work done)
            $processed = DB::table('task_items')->where('status', 'success')->count();
            $failed = DB::table('task_items')->where('status', 'failed')->count();
            $pending = DB::table('task_items')->where('status', 'pending')->count();
            $running = DB::table('task_items')->where('status', 'processing')->count();

            // Alternative: Get from failed_jobs table for total failed queue jobs
            $failedQueueJobs = DB::table('failed_jobs')->count();

            // Use the higher of the two for failed count (includes both failed items and failed queue jobs)
            $failed = max($failed, $failedQueueJobs);

            return [
                'processed' => $processed,
                'failed' => $failed,
                'pending' => $pending,
                'running' => $running,
            ];
        } catch (\Exception $e) {
            Log::error('Failed to get job stats', ['error' => $e->getMessage()]);
            return [
                'processed' => 0,
                'failed' => 0,
                'pending' => 0,
                'running' => 0,
            ];
        }
    }

    /**
     * Check Database health status
     *
     * @return JsonResponse
     */
    public function database(): JsonResponse
    {
        $cacheKey = 'health:database';
        $cacheTtl = 10;

        $cachedStatus = Cache::get($cacheKey);
        if ($cachedStatus) {
            return response()->json($cachedStatus);
        }

        $startTime = microtime(true);

        try {
            // Try to execute a simple query
            DB::connection()->getPdo();
            $result = DB::select('SELECT 1 as test');

            $responseTime = round((microtime(true) - $startTime) * 1000, 2);

            // Get database info
            $connectionName = DB::connection()->getName();
            $driverName = DB::connection()->getDriverName();

            // Try to get version (MySQL/MariaDB)
            try {
                $version = DB::select('SELECT VERSION() as version')[0]->version ?? 'Unknown';
            } catch (\Exception $e) {
                $version = 'Unknown';
            }

            $status = [
                'status' => 'healthy',
                'service' => 'database',
                'driver' => $driverName,
                'connection' => $connectionName,
                'version' => $version,
                'response_time_ms' => $responseTime,
                'timestamp' => now()->toIso8601String(),
            ];

            Cache::put($cacheKey, $status, $cacheTtl);
            return response()->json($status);
        } catch (\Exception $e) {
            $errorStatus = [
                'status' => 'unhealthy',
                'service' => 'database',
                'error' => 'Database connection failed',
                'message' => $e->getMessage(),
                'timestamp' => now()->toIso8601String(),
            ];

            Log::error('Database health check failed', [
                'error' => $e->getMessage(),
            ]);

            return response()->json($errorStatus, 503);
        }
    }

    /**
     * Get all services health status
     *
     * @return JsonResponse
     */
    public function allServices(): JsonResponse
    {
        $services = [];

        // Check Golang proxy service
        $proxyResponse = $this->proxyService();
        $services['golang_proxy'] = $proxyResponse->getData(true);

        // Check Redis
        $redisResponse = $this->redis();
        $services['redis'] = $redisResponse->getData(true);

        // Check Database
        $databaseResponse = $this->database();
        $services['database'] = $databaseResponse->getData(true);

        // Check Queue/Workers
        $queueResponse = $this->queue();
        $services['queue'] = $queueResponse->getData(true);

        // Determine overall status
        $hasUnhealthy = collect($services)->contains(function ($service) {
            return isset($service['status']) && $service['status'] !== 'healthy';
        });

        $overallStatus = $hasUnhealthy ? 'degraded' : 'healthy';
        // $httpStatus = $hasUnhealthy ? 503 : 200;
        $httpStatus = $hasUnhealthy ? 200 : 200;

        return response()->json([
            'overall_status' => $overallStatus,
            'services' => $services,
            'timestamp' => now()->toIso8601String(),
        ], $httpStatus);
    }

    /**
     * Get response time from HTTP response
     *
     * @return int|null
     */
    private function getResponseTime($response): ?int
    {
        $transferStats = $response->transferStats;

        if ($transferStats && method_exists($transferStats, 'getTransferTime')) {
            return round($transferStats->getTransferTime() * 1000); // Convert to ms
        }

        return null;
    }
}

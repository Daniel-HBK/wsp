<?php

namespace App\Jobs\Middleware;

use Illuminate\Support\Facades\Redis;
use Illuminate\Support\Facades\Log;

class RateLimitScraping
{
    /**
     * Process the queued job.
     *
     * @param  mixed  $job
     * @param  callable  $next
     * @return mixed
     */
    public function handle($job, $next)
    {
        $maxConcurrent = config('scraping.rate_limiting.max_concurrent_jobs', 50);
        $lockKey = 'scraping:concurrent:limit';
        
        // Try to acquire a slot
        $slot = $this->acquireSlot($lockKey, $maxConcurrent);
        
        if ($slot === false) {
            // No slots available, release job back to queue
            Log::debug("Concurrency limit reached ({$maxConcurrent}), releasing job back to queue");
            return $job->release(10); // Retry after 10 seconds
        }
        
        try {
            // Process the job
            return $next($job);
        } finally {
            // Always release the slot
            $this->releaseSlot($lockKey, $slot);
        }
    }
    
    /**
     * Acquire a concurrent execution slot
     *
     * @param string $lockKey
     * @param int $maxConcurrent
     * @return int|false Slot number or false if none available
     */
    private function acquireSlot(string $lockKey, int $maxConcurrent)
    {
        // Try to find an available slot
        for ($slot = 1; $slot <= $maxConcurrent; $slot++) {
            $slotKey = "{$lockKey}:{$slot}";
            
            // Try to acquire this slot with a 60-second expiry (safety net)
            $acquired = Redis::set($slotKey, 1, 'EX', 60, 'NX');
            
            if ($acquired) {
                return $slot;
            }
        }
        
        return false; // No slots available
    }
    
    /**
     * Release a concurrent execution slot
     *
     * @param string $lockKey
     * @param int $slot
     * @return void
     */
    private function releaseSlot(string $lockKey, int $slot): void
    {
        $slotKey = "{$lockKey}:{$slot}";
        Redis::del($slotKey);
    }
}

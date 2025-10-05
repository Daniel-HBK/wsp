<?php

namespace App\Services\Scraping;

use App\Models\RateLimit;
use App\Exceptions\RateLimitException;
use Illuminate\Support\Facades\Cache;

class RateLimitService
{
    /**
     * Check and enforce rate limit for a domain
     *
     * @param string $url
     * @param int|null $limitPerMinute
     * @return void
     * @throws RateLimitException
     */
    public function checkLimit(string $url, ?int $limitPerMinute = null): void
    {
        if (!config('scraping.rate_limiting.enforce', true)) {
            return;
        }

        $domain = parse_url($url, PHP_URL_HOST);

        if (!$domain) {
            return;
        }

        // Get limit for this domain
        $limit = $limitPerMinute ?? $this->getLimitForDomain($domain);

        $windowStart = now()->startOfMinute();

        // Use cache for faster lookups
        $cacheKey = "rate_limit:{$domain}:{$windowStart->timestamp}";

        $count = Cache::remember($cacheKey, 60, function () use ($domain, $windowStart, $limit) {
            $rateLimit = RateLimit::firstOrCreate(
                [
                    'domain' => $domain,
                    'window_start' => $windowStart,
                ],
                [
                    'request_count' => 0,
                    'limit_per_minute' => $limit,
                ]
            );

            return $rateLimit->request_count;
        });

        if ($count >= $limit) {
            throw new RateLimitException(
                "Rate limit exceeded for {$domain}. Limit: {$limit}/min",
                $domain,
                $limit
            );
        }
    }

    /**
     * Increment rate limit counter
     *
     * @param string $url
     * @return void
     */
    public function increment(string $url): void
    {
        $domain = parse_url($url, PHP_URL_HOST);

        if (!$domain) {
            return;
        }

        $windowStart = now()->startOfMinute();

        RateLimit::where('domain', $domain)
            ->where('window_start', $windowStart)
            ->increment('request_count');

        // Update cache
        $cacheKey = "rate_limit:{$domain}:{$windowStart->timestamp}";
        Cache::forget($cacheKey);
    }

    /**
     * Get remaining requests for a domain
     *
     * @param string $url
     * @param int|null $limitPerMinute
     * @return int
     */
    public function getRemaining(string $url, ?int $limitPerMinute = null): int
    {
        $domain = parse_url($url, PHP_URL_HOST);

        if (!$domain) {
            return 0;
        }

        $limit = $limitPerMinute ?? $this->getLimitForDomain($domain);
        $windowStart = now()->startOfMinute();

        $rateLimit = RateLimit::where('domain', $domain)
            ->where('window_start', $windowStart)
            ->first();

        if (!$rateLimit) {
            return $limit;
        }

        return max(0, $limit - $rateLimit->request_count);
    }

    /**
     * Get the rate limit for a specific domain
     *
     * @param string $domain
     * @return int
     */
    public function getLimitForDomain(string $domain): int
    {
        $domainLimits = config('scraping.rate_limiting.domain_limits', []);

        // Check for exact domain match
        if (isset($domainLimits[$domain])) {
            return $domainLimits[$domain];
        }

        // Check for wildcard matches (e.g., *.amazon.com)
        foreach ($domainLimits as $pattern => $limit) {
            if (str_contains($pattern, '*')) {
                $regex = '/' . str_replace(['*', '.'], ['.*', '\.'], $pattern) . '/';
                if (preg_match($regex, $domain)) {
                    return $limit;
                }
            }
        }

        // Return default limit
        return config('scraping.rate_limiting.default_per_domain', 10);
    }

    /**
     * Check if domain has exceeded rate limit
     *
     * @param string $url
     * @return bool
     */
    public function isExceeded(string $url): bool
    {
        try {
            $this->checkLimit($url);
            return false;
        } catch (RateLimitException $e) {
            return true;
        }
    }

    /**
     * Get time until rate limit resets (in seconds)
     *
     * @return int
     */
    public function getTimeUntilReset(): int
    {
        $now = now();
        $nextMinute = $now->copy()->addMinute()->startOfMinute();

        return $nextMinute->diffInSeconds($now);
    }

    /**
     * Reset rate limit for a domain (admin function)
     *
     * @param string $domain
     * @return void
     */
    public function resetDomain(string $domain): void
    {
        RateLimit::where('domain', $domain)->delete();

        // Clear cache
        $windowStart = now()->startOfMinute();
        $cacheKey = "rate_limit:{$domain}:{$windowStart->timestamp}";
        Cache::forget($cacheKey);
    }

    /**
     * Get rate limit statistics for a domain
     *
     * @param string $url
     * @return array
     */
    public function getStats(string $url): array
    {
        $domain = parse_url($url, PHP_URL_HOST);

        if (!$domain) {
            return [];
        }

        $limit = $this->getLimitForDomain($domain);
        $remaining = $this->getRemaining($url);
        $used = $limit - $remaining;

        return [
            'domain' => $domain,
            'limit' => $limit,
            'used' => $used,
            'remaining' => $remaining,
            'usage_percent' => $limit > 0 ? round(($used / $limit) * 100, 2) : 0,
            'reset_in_seconds' => $this->getTimeUntilReset(),
        ];
    }

    /**
     * Clean up old rate limit records
     *
     * @param int $olderThanMinutes
     * @return int Number of deleted records
     */
    public function cleanup(int $olderThanMinutes = 60): int
    {
        return RateLimit::where('window_start', '<', now()->subMinutes($olderThanMinutes))
            ->delete();
    }
}

<?php

namespace App\Services\Scraping;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class ProxyService
{
    /**
     * Golang service URL
     *
     * @var string
     */
    private string $golangServiceUrl;

    /**
     * Create a new ProxyService instance.
     */
    public function __construct()
    {
        $this->golangServiceUrl = config('scraping.golang_service_url', 'http://localhost:8080');
    }

    /**
     * Get a random user-agent from Golang service
     *
     * @return string
     */
    public function getUserAgent(): string
    {
        // Check if user-agent rotation is enabled
        if (!config('scraping.defaults.user_agent_rotation', true)) {
            return $this->getFallbackUserAgent();
        }

        try {
            // Try to get from Golang microservice with timeout
            $response = Http::timeout(5)
                ->get("{$this->golangServiceUrl}/user-agent");
            
            if ($response->successful() && isset($response->json()['user_agent'])) {
                return $response->json('user_agent');
            }

            Log::warning('Golang service returned unsuccessful response', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);
        } catch (\Exception $e) {
            // Fallback to local pool if service unavailable
            Log::warning('Golang service unavailable, using fallback', [
                'error' => $e->getMessage(),
                'service_url' => $this->golangServiceUrl,
            ]);
        }
        
        // Fallback: Local user-agent pool
        return $this->getFallbackUserAgent();
    }

    /**
     * Fallback user-agent pool (if Golang service is down)
     *
     * @return string
     */
    private function getFallbackUserAgent(): string
    {
        $userAgents = config('scraping.user_agents', [
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15',
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        ]);
        
        return $userAgents[array_rand($userAgents)];
    }

    /**
     * Get a desktop user-agent
     *
     * @return string
     */
    public function getDesktopUserAgent(): string
    {
        try {
            $response = Http::timeout(5)
                ->get("{$this->golangServiceUrl}/user-agent/desktop");
            
            if ($response->successful() && isset($response->json()['user_agent'])) {
                return $response->json('user_agent');
            }
        } catch (\Exception $e) {
            Log::debug('Desktop user-agent request failed, using fallback');
        }
        
        return $this->getFallbackUserAgent();
    }

    /**
     * Get a mobile user-agent
     *
     * @return string
     */
    public function getMobileUserAgent(): string
    {
        try {
            $response = Http::timeout(5)
                ->get("{$this->golangServiceUrl}/user-agent/mobile");
            
            if ($response->successful() && isset($response->json()['user_agent'])) {
                return $response->json('user_agent');
            }
        } catch (\Exception $e) {
            Log::debug('Mobile user-agent request failed, using fallback');
        }
        
        // Fallback to mobile user-agents
        $mobileUserAgents = [
            'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1',
            'Mozilla/5.0 (iPad; CPU OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1',
            'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.43 Mobile Safari/537.36',
        ];
        
        return $mobileUserAgents[array_rand($mobileUserAgents)];
    }

    /**
     * Check if Golang service is available
     *
     * @return bool
     */
    public function isServiceAvailable(): bool
    {
        // Cache the result for 5 minutes
        return Cache::remember('golang_service_available', 300, function () {
            try {
                $response = Http::timeout(2)
                    ->get("{$this->golangServiceUrl}/health");
                
                return $response->successful();
            } catch (\Exception $e) {
                return false;
            }
        });
    }

    /**
     * Get service health status
     *
     * @return array
     */
    public function getHealthStatus(): array
    {
        try {
            $startTime = microtime(true);
            
            $response = Http::timeout(5)
                ->get("{$this->golangServiceUrl}/health");
            
            $latency = round((microtime(true) - $startTime) * 1000); // ms
            
            return [
                'available' => $response->successful(),
                'status_code' => $response->status(),
                'latency_ms' => $latency,
                'service_url' => $this->golangServiceUrl,
                'timestamp' => now()->toIso8601String(),
            ];
        } catch (\Exception $e) {
            return [
                'available' => false,
                'error' => $e->getMessage(),
                'service_url' => $this->golangServiceUrl,
                'timestamp' => now()->toIso8601String(),
            ];
        }
    }

    /**
     * Get headers with random user-agent
     *
     * @param array $additionalHeaders
     * @return array
     */
    public function getHeaders(array $additionalHeaders = []): array
    {
        return array_merge([
            'User-Agent' => $this->getUserAgent(),
            'Accept' => 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language' => 'en-US,en;q=0.9',
            'Accept-Encoding' => 'gzip, deflate, br',
            'DNT' => '1',
            'Connection' => 'keep-alive',
            'Upgrade-Insecure-Requests' => '1',
        ], $additionalHeaders);
    }
}

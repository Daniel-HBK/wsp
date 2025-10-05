<?php

namespace App\Exceptions;

use Exception;

class RateLimitException extends Exception
{
    /**
     * The domain that exceeded the rate limit.
     *
     * @var string
     */
    protected $domain;

    /**
     * The limit that was exceeded.
     *
     * @var int
     */
    protected $limit;

    /**
     * Create a new rate limit exception instance.
     *
     * @param  string  $message
     * @param  string|null  $domain
     * @param  int|null  $limit
     * @return void
     */
    public function __construct(string $message = 'Rate limit exceeded', ?string $domain = null, ?int $limit = null)
    {
        parent::__construct($message);
        
        $this->domain = $domain;
        $this->limit = $limit;
    }

    /**
     * Get the domain that exceeded the rate limit.
     *
     * @return string|null
     */
    public function getDomain(): ?string
    {
        return $this->domain;
    }

    /**
     * Get the limit that was exceeded.
     *
     * @return int|null
     */
    public function getLimit(): ?int
    {
        return $this->limit;
    }

    /**
     * Render the exception as an HTTP response.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function render()
    {
        return response()->json([
            'error' => 'Rate limit exceeded',
            'message' => $this->getMessage(),
            'domain' => $this->domain,
            'limit' => $this->limit,
            'retry_after' => 60, // seconds
        ], 429);
    }
}

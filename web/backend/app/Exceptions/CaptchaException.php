<?php

namespace App\Exceptions;

use Exception;

class CaptchaException extends Exception
{
    /**
     * The URL that triggered the CAPTCHA.
     *
     * @var string|null
     */
    protected $url;

    /**
     * The domain that triggered the CAPTCHA.
     *
     * @var string|null
     */
    protected $domain;

    /**
     * Create a new CAPTCHA exception instance.
     *
     * @param  string  $message
     * @param  string|null  $url
     * @param  string|null  $domain
     * @return void
     */
    public function __construct(string $message = 'CAPTCHA detected', ?string $url = null, ?string $domain = null)
    {
        parent::__construct($message);
        
        $this->url = $url;
        $this->domain = $domain;
    }

    /**
     * Get the URL that triggered the CAPTCHA.
     *
     * @return string|null
     */
    public function getUrl(): ?string
    {
        return $this->url;
    }

    /**
     * Get the domain that triggered the CAPTCHA.
     *
     * @return string|null
     */
    public function getDomain(): ?string
    {
        return $this->domain;
    }

    /**
     * Render the exception as an HTTP response.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function render()
    {
        return response()->json([
            'error' => 'CAPTCHA detected',
            'message' => $this->getMessage(),
            'url' => $this->url,
            'domain' => $this->domain,
            'action' => 'manual_intervention_required',
        ], 403);
    }
}

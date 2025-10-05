<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\App;

class SetLocale
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Get locale from various sources (in order of priority)
        $locale = $this->getLocaleFromRequest($request);
        
        // Validate and set locale
        if ($this->isValidLocale($locale)) {
            App::setLocale($locale);
        }
        
        return $next($request);
    }

    /**
     * Get locale from request headers or query parameters
     *
     * @param Request $request
     * @return string
     */
    private function getLocaleFromRequest(Request $request): string
    {
        // 1. Check query parameter (?lang=ar)
        if ($request->has('lang')) {
            return $request->query('lang');
        }
        
        // 2. Check custom header (X-Locale: ar)
        if ($request->hasHeader('X-Locale')) {
            return $request->header('X-Locale');
        }
        
        // 3. Check Accept-Language header
        if ($request->hasHeader('Accept-Language')) {
            $acceptLanguage = $request->header('Accept-Language');
            // Parse first locale from Accept-Language header
            $locale = strtok($acceptLanguage, ',;');
            // Extract base locale (e.g., 'ar' from 'ar-EG')
            return strtok($locale, '-');
        }
        
        // 4. Default to configured locale
        return config('app.locale', 'en');
    }

    /**
     * Check if locale is valid/supported
     *
     * @param string $locale
     * @return bool
     */
    private function isValidLocale(string $locale): bool
    {
        $supportedLocales = config('app.supported_locales', ['en', 'ar']);
        return in_array($locale, $supportedLocales);
    }
}

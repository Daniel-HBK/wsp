<?php

namespace App\Services\Scraping;

class ValidationService
{
    /**
     * Validate scraped product data
     *
     * @param array $data
     * @return array
     */
    public function validate(array $data): array
    {
        $errors = [];
        $warnings = [];
        $score = 100;

        // Required fields validation
        if (empty($data['title'])) {
            $errors[] = 'Missing product title';
            $score -= 50;
        } elseif (strlen($data['title']) < config('scraping.validation.min_title_length', 10)) {
            $warnings[] = 'Title too short (possibly incomplete)';
            $score -= 10;
        } elseif (strlen($data['title']) > config('scraping.validation.max_title_length', 500)) {
            $warnings[] = 'Title too long (possibly contains extra text)';
            $score -= 5;
        }

        // Price validation
        if (empty($data['price'])) {
            $errors[] = 'Missing price';
            $score -= 30;
        } elseif (!is_numeric($data['price']) || $data['price'] < 0) {
            $errors[] = 'Invalid price value';
            $score -= 30;
        } elseif ($data['price'] > config('scraping.validation.max_price', 100000)) {
            $warnings[] = 'Unusually high price - needs manual review';
            $score -= 5;
        } elseif ($data['price'] < config('scraping.validation.min_price', 1)) {
            $warnings[] = 'Unusually low price - needs manual review';
            $score -= 5;
        }

        // Image URL validation
        if (empty($data['image_url'])) {
            $warnings[] = 'Missing product image';
            $score -= 15;
        } elseif (!filter_var($data['image_url'], FILTER_VALIDATE_URL)) {
            $errors[] = 'Invalid image URL';
            $score -= 20;
        }

        // Source URL validation
        if (empty($data['source_url'])) {
            $errors[] = 'Missing source URL';
            $score -= 30;
        } elseif (!filter_var($data['source_url'], FILTER_VALIDATE_URL)) {
            $errors[] = 'Invalid source URL';
            $score -= 30;
        }

        // Domain validation
        if (empty($data['domain'])) {
            $warnings[] = 'Missing domain information';
            $score -= 10;
        }

        return [
            'is_valid' => empty($errors),
            'quality_score' => max(0, $score),
            'errors' => $errors,
            'warnings' => $warnings,
        ];
    }

    /**
     * Generate content hash for deduplication
     *
     * @param array $data
     * @return string
     */
    public function generateContentHash(array $data): string
    {
        $content = implode('|', [
            strtolower(trim($data['title'] ?? '')),
            $data['price'] ?? '',
            $this->extractDomain($data['source_url'] ?? ''),
        ]);

        return hash('sha256', $content);
    }

    /**
     * Normalize URL for deduplication
     *
     * @param string $url
     * @return string
     */
    public function normalizeUrl(string $url): string
    {
        $parsed = parse_url($url);

        // Remove common tracking parameters
        $trackingParams = config('scraping.deduplication.tracking_params', [
            'utm_source',
            'utm_medium',
            'utm_campaign',
            'ref',
            'source'
        ]);

        if (isset($parsed['query'])) {
            parse_str($parsed['query'], $queryParams);
            $queryParams = array_diff_key($queryParams, array_flip($trackingParams));
            $parsed['query'] = http_build_query($queryParams);
        }

        // Rebuild URL
        $normalized = $parsed['scheme'] . '://' . $parsed['host'];
        $normalized .= $parsed['path'] ?? '/';

        if (!empty($parsed['query'])) {
            $normalized .= '?' . $parsed['query'];
        }

        return $normalized;
    }

    /**
     * Extract domain from URL
     *
     * @param string $url
     * @return string
     */
    private function extractDomain(string $url): string
    {
        return parse_url($url, PHP_URL_HOST) ?? '';
    }

    /**
     * Validate price format
     *
     * @param mixed $price
     * @return bool
     */
    public function isValidPrice($price): bool
    {
        if (!is_numeric($price)) {
            return false;
        }

        $price = (float) $price;
        $minPrice = config('scraping.validation.min_price', 0.01);
        $maxPrice = config('scraping.validation.max_price', 1000000);

        return $price >= $minPrice && $price <= $maxPrice;
    }

    /**
     * Validate currency code (ISO 4217)
     *
     * @param string $currency
     * @return bool
     */
    public function isValidCurrency(string $currency): bool
    {
        // Common currency codes
        $validCurrencies = [
            'EGP',
            'EUR',
            'GBP',
            'JPY',
            'CAD',
            'AUD',
            'CHF',
            'CNY',
            'SEK',
            'USD',
            'NZD',
            'MXN',
            'SGD',
            'HKD',
            'NOK',
            'KRW',
            'TRY',
            'RUB',
            'INR',
            'BRL',
            'ZAR',
            'EGP',
            'SAR',
            'AED',
            'QAR'
        ];

        return in_array(strtoupper($currency), $validCurrencies);
    }

    /**
     * Calculate quality score based on available data
     *
     * @param array $data
     * @return int
     */
    public function calculateQualityScore(array $data): int
    {
        $validation = $this->validate($data);
        return $validation['quality_score'];
    }

    /**
     * Check if data meets minimum quality threshold
     *
     * @param array $data
     * @param int $threshold
     * @return bool
     */
    public function meetsQualityThreshold(array $data, int $threshold = 60): bool
    {
        return $this->calculateQualityScore($data) >= $threshold;
    }
}
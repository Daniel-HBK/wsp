<?php

namespace App\Services;

use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Reader\Exception as ReaderException;

class UrlProcessor
{
    /**
     * Process and clean URLs
     *
     * @param array $rawUrls
     * @return array
     */
    public function process(array $rawUrls): array
    {
        $cleaned = [];
        $stats = [
            'total' => count($rawUrls),
            'duplicates' => 0,
            'fixed' => 0,
            'invalid' => 0,
        ];
        
        foreach ($rawUrls as $url) {
            // Trim whitespace
            $url = trim($url);
            
            // Skip empty lines
            if (empty($url)) {
                continue;
            }
            
            // Skip comments
            if (str_starts_with($url, '#')) {
                continue;
            }
            
            // Fix missing protocol only if it looks like a URL
            if (!preg_match('/^https?:\/\//i', $url)) {
                // Check if it looks like a domain (has dots and no spaces)
                if (preg_match('/^[a-z0-9\-\.]+\.[a-z]{2,}/i', $url) || str_contains($url, '/')) {
                    $url = 'https://' . $url;
                    $stats['fixed']++;
                } else {
                    // Doesn't look like a URL at all
                    $stats['invalid']++;
                    continue;
                }
            }
            
            // Validate URL format
            if (!filter_var($url, FILTER_VALIDATE_URL)) {
                $stats['invalid']++;
                continue;
            }
            
            // Validate that it has a proper domain
            $host = parse_url($url, PHP_URL_HOST);
            if (!$host || !str_contains($host, '.')) {
                $stats['invalid']++;
                continue;
            }
            
            // Normalize URL
            $normalized = $this->normalizeUrl($url);
            
            // Check for duplicates
            if (in_array($normalized, $cleaned)) {
                $stats['duplicates']++;
                continue;
            }
            
            $cleaned[] = $normalized;
        }
        
        return [
            'urls' => $cleaned,
            'stats' => $stats,
            'domains' => $this->groupByDomain($cleaned),
        ];
    }

    /**
     * Normalize URL (remove tracking params, lowercase, etc.)
     *
     * @param string $url
     * @return string
     */
    private function normalizeUrl(string $url): string
    {
        $parsed = parse_url($url);
        
        // Remove tracking parameters
        $trackingParams = config('scraping.deduplication.tracking_params', [
            'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
            'ref', 'source', 'fbclid', 'gclid', 'msclkid',
        ]);
        
        if (isset($parsed['query'])) {
            parse_str($parsed['query'], $queryParams);
            $queryParams = array_diff_key($queryParams, array_flip($trackingParams));
            
            if (!empty($queryParams)) {
                ksort($queryParams); // Sort for consistency
                $parsed['query'] = http_build_query($queryParams);
            } else {
                unset($parsed['query']);
            }
        }
        
        // Rebuild URL
        $normalized = ($parsed['scheme'] ?? 'https') . '://';
        $normalized .= strtolower($parsed['host'] ?? '');
        $normalized .= $parsed['path'] ?? '/';
        
        if (!empty($parsed['query'])) {
            $normalized .= '?' . $parsed['query'];
        }
        
        // Remove trailing slash (except for root)
        if (strlen($normalized) > 1 && substr($normalized, -1) === '/') {
            $normalized = substr($normalized, 0, -1);
        }
        
        return $normalized;
    }

    /**
     * Group URLs by domain
     *
     * @param array $urls
     * @return array
     */
    private function groupByDomain(array $urls): array
    {
        $grouped = [];
        
        foreach ($urls as $url) {
            $domain = parse_url($url, PHP_URL_HOST);
            if (!isset($grouped[$domain])) {
                $grouped[$domain] = 0;
            }
            $grouped[$domain]++;
        }
        
        arsort($grouped); // Sort by count descending
        
        return $grouped;
    }

    /**
     * Parse URLs from file content
     *
     * @param string $content
     * @param string $fileType
     * @return array
     * @throws \InvalidArgumentException
     */
    public function parseFile(string $content, string $fileType): array
    {
        return match ($fileType) {
            'txt' => $this->parseTextFile($content),
            'csv' => $this->parseCsvFile($content),
            'json' => $this->parseJsonFile($content),
            'xlsx' => $this->parseXlsxFile($content),
            default => throw new \InvalidArgumentException("Unsupported file type: {$fileType}"),
        };
    }

    /**
     * Parse text file (one URL per line)
     *
     * @param string $content
     * @return array
     */
    private function parseTextFile(string $content): array
    {
        return array_filter(
            array_map('trim', explode("\n", $content)),
            fn($line) => !empty($line) && !str_starts_with($line, '#')
        );
    }

    /**
     * Parse CSV file (expects 'url' column)
     *
     * @param string $content
     * @return array
     */
    private function parseCsvFile(string $content): array
    {
        $lines = str_getcsv($content, "\n");
        $urls = [];
        $headers = null;
        
        foreach ($lines as $index => $line) {
            $data = str_getcsv($line);
            
            // First line is headers
            if ($index === 0) {
                $headers = array_map('trim', $data);
                continue;
            }
            
            // Find URL column
            $urlIndex = array_search('url', array_map('strtolower', $headers));
            
            if ($urlIndex !== false && isset($data[$urlIndex])) {
                $urls[] = trim($data[$urlIndex]);
            }
        }
        
        return $urls;
    }

    /**
     * Parse JSON file (expects array of URLs or objects with 'url' property)
     *
     * @param string $content
     * @return array
     * @throws \InvalidArgumentException
     */
    private function parseJsonFile(string $content): array
    {
        $data = json_decode($content, true);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new \InvalidArgumentException('Invalid JSON file');
        }
        
        // Handle array of strings
        if (isset($data[0]) && is_string($data[0])) {
            return $data;
        }
        
        // Handle array of objects with 'url' property
        return array_map(
            fn($item) => $item['url'] ?? null,
            array_filter($data, fn($item) => isset($item['url']))
        );
    }

    /**
     * Parse XLSX file (expects 'url' column or first column)
     *
     * @param string $content
     * @return array
     * @throws \InvalidArgumentException
     */
    private function parseXlsxFile(string $content): array
    {
        try {
            // Save to temporary file (PhpSpreadsheet needs a file path)
            $tempFile = tempnam(sys_get_temp_dir(), 'xlsx_');
            file_put_contents($tempFile, $content);
            
            $spreadsheet = IOFactory::load($tempFile);
            $worksheet = $spreadsheet->getActiveSheet();
            $rows = $worksheet->toArray();
            
            // Clean up temp file
            unlink($tempFile);
            
            if (empty($rows)) {
                return [];
            }
            
            $urls = [];
            $headers = array_map('strtolower', $rows[0] ?? []);
            $urlColumnIndex = array_search('url', $headers);
            
            // If no 'url' column found, use first column
            if ($urlColumnIndex === false) {
                $urlColumnIndex = 0;
            }
            
            // Start from row 1 (skip headers)
            for ($i = 1; $i < count($rows); $i++) {
                if (isset($rows[$i][$urlColumnIndex])) {
                    $url = trim((string)$rows[$i][$urlColumnIndex]);
                    if (!empty($url) && !str_starts_with($url, '#')) {
                        $urls[] = $url;
                    }
                }
            }
            
            return $urls;
            
        } catch (ReaderException $e) {
            throw new \InvalidArgumentException('Invalid XLSX file: ' . $e->getMessage());
        } catch (\Exception $e) {
            throw new \InvalidArgumentException('Error parsing XLSX file: ' . $e->getMessage());
        }
    }

    /**
     * Validate a single URL
     *
     * @param string $url
     * @return bool
     */
    public function isValidUrl(string $url): bool
    {
        $url = trim($url);
        
        // Skip empty or comments
        if (empty($url) || str_starts_with($url, '#')) {
            return false;
        }
        
        // Fix missing protocol only if it looks like a URL
        if (!preg_match('/^https?:\/\//i', $url)) {
            // Check if it looks like a domain (has dots and no spaces)
            if (!preg_match('/^[a-z0-9\-\.]+\.[a-z]{2,}/i', $url) && !str_contains($url, '/')) {
                return false;
            }
            $url = 'https://' . $url;
        }
        
        // Validate URL format
        if (filter_var($url, FILTER_VALIDATE_URL) === false) {
            return false;
        }
        
        // Validate that it has a proper domain
        $host = parse_url($url, PHP_URL_HOST);
        return $host && str_contains($host, '.');
    }

    /**
     * Extract domain from URL
     *
     * @param string $url
     * @return string|null
     */
    public function extractDomain(string $url): ?string
    {
        return parse_url($url, PHP_URL_HOST);
    }
}

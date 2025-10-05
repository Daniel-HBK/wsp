<?php

namespace App\Services\Scraping;

use Symfony\Component\DomCrawler\Crawler;
use App\Exceptions\ParsingException;

class ParserService
{
    /**
     * Parse product data from HTML
     *
     * @param string $html
     * @param string $url
     * @return array
     * @throws ParsingException
     */
    public function parseProduct(string $html, string $url): array
    {
        $memoryBefore = memory_get_usage(true);

        try {
            // Check HTML size
            $htmlSizeMb = strlen($html) / 1024 / 1024;
            $maxSize = config('scraping.parsing.max_html_size_mb', 2);

            if ($htmlSizeMb > $maxSize) {
                throw new ParsingException("HTML size ({$htmlSizeMb}MB) exceeds limit ({$maxSize}MB)", $url);
            }

            // Extract domain for domain-specific parsing first (before creating crawler)
            $domain = parse_url($url, PHP_URL_HOST);

            if (!$domain) {
                throw new ParsingException("Invalid URL: cannot extract domain", $url);
            }

            // Create crawler and parse
            $crawler = new Crawler($html);

            // Clear HTML from memory
            unset($html);

            // Use domain-specific parser if enabled
            if (config('scraping.parsing.use_domain_parsers', true)) {
                try {
                    $result = $this->parseDomainSpecific($crawler, $domain);
                } catch (\Exception $e) {
                    if (config('scraping.parsing.fallback_to_generic', true)) {
                        $result = $this->parseGeneric($crawler);
                    } else {
                        throw $e;
                    }
                }
            } else {
                $result = $this->parseGeneric($crawler);
            }

            // Clear crawler from memory
            unset($crawler);

            // Force garbage collection for large parses
            $memoryAfter = memory_get_usage(true);
            $memoryUsedMb = ($memoryAfter - $memoryBefore) / 1024 / 1024;

            if ($memoryUsedMb > 50) {
                gc_collect_cycles();
            }

            return $result;
        } catch (ParsingException $e) {
            // Clean up memory on error
            unset($html, $crawler);
            gc_collect_cycles();
            throw $e;
        } catch (\Exception $e) {
            // Clean up memory on error
            unset($html, $crawler);
            gc_collect_cycles();
            throw new ParsingException("Failed to parse product: " . $e->getMessage(), $url);
        }
    }

    /**
     * Parse with domain-specific rules
     *
     * @param Crawler $crawler
     * @param string $domain
     * @return array
     */
    private function parseDomainSpecific(Crawler $crawler, string $domain): array
    {
        return match (true) {
            str_contains($domain, 'amazon') => $this->parseAmazon($crawler),
            str_contains($domain, 'jumia') => $this->parseJumia($crawler),
            default => $this->parseGeneric($crawler),
        };
    }

    /**
     * Amazon-specific parsing
     *
     * @param Crawler $crawler
     * @return array
     */
    private function parseAmazon(Crawler $crawler): array
    {
        return [
            'title' => $this->extractText($crawler, [
                '#productTitle',
                '#title',
                'h1.product-title',
            ]),
            'price' => $this->extractPrice($crawler, [
                '.a-price .a-offscreen',
                '#priceblock_ourprice',
                '#priceblock_dealprice',
                '.a-price-whole',
                'span.price',
            ]),
            'image_url' => $this->extractImage($crawler, [
                '#landingImage',
                '#imgBlkFront',
                'img.a-dynamic-image',
            ]),
        ];
    }

    /**
     * Jumia-specific parsing
     *
     * @param Crawler $crawler
     * @return array
     */
    private function parseJumia(Crawler $crawler): array
    {
        // Try JavaScript store extraction first (most reliable for Jumia SPAs)
        $jsData = $this->extractJumiaJsStore($crawler);
        
        // Then try JSON-LD extraction
        $jsonLdData = $this->extractJsonLd($crawler);
        
        return [
            'title' => $jsData['title'] ?? $jsonLdData['title'] ?? $this->extractText($crawler, [
                'h1.-fs20.-pts.-pbxs',
                'h1.title',
                'h1[itemprop="name"]',
                'h1',
                'meta[property="og:title"]',
                'title',
            ]),
            'price' => $jsData['price'] ?? $jsonLdData['price'] ?? $this->extractPrice($crawler, [
                '.-b.-ltr.-tal.-fs24',
                'span.-b.-ltr.-tal.-fs24',
                '.price',
                '.-pam',
                'span.price',
                '[data-price]',
                'meta[property="product:price:amount"]',
            ]),
            'image_url' => $jsData['image_url'] ?? $jsonLdData['image_url'] ?? $this->extractImage($crawler, [
                '.-fw.-mw img',
                'img.image',
                'img[itemprop="image"]',
                'meta[property="og:image"]',
                'img',
            ]),
        ];
    }

    /**
     * Generic fallback parsing
     *
     * @param Crawler $crawler
     * @return array
     */
    private function parseGeneric(Crawler $crawler): array
    {
        return [
            'title' => $this->extractText($crawler, [
                'h1.product-title',
                'h1[itemprop="name"]',
                'meta[property="og:title"]',
                'h1',
                'title',
            ]),
            'price' => $this->extractPrice($crawler, [
                '.price',
                '[itemprop="price"]',
                '.product-price',
                'meta[property="og:price:amount"]',
                'span.price',
            ]),
            'image_url' => $this->extractImage($crawler, [
                '.product-image img',
                '[itemprop="image"]',
                'meta[property="og:image"]',
                'img.main-image',
            ]),
        ];
    }

    /**
     * Extract text from multiple selectors (first match wins)
     *
     * @param Crawler $crawler
     * @param string|array $selectors
     * @return string|null
     */
    private function extractText(Crawler $crawler, string|array $selectors): ?string
    {
        $selectors = is_array($selectors) ? $selectors : [$selectors];

        foreach ($selectors as $selector) {
            try {
                // Try regular element
                if (!str_starts_with($selector, 'meta')) {
                    $text = $crawler->filter($selector)->first()->text();
                    if (!empty(trim($text))) {
                        return trim($text);
                    }
                } else {
                    // Try meta tag
                    $content = $crawler->filter($selector)->first()->attr('content');
                    if (!empty(trim($content))) {
                        return trim($content);
                    }
                }
            } catch (\Exception $e) {
                continue;
            }
        }

        return null;
    }

    /**
     * Extract and parse price
     *
     * @param Crawler $crawler
     * @param string|array $selectors
     * @return float|null
     */
    private function extractPrice(Crawler $crawler, string|array $selectors): ?float
    {
        $priceText = $this->extractText($crawler, $selectors);

        if (!$priceText) {
            return null;
        }

        // Remove currency symbols and extract numeric value
        // Supports: $999, $999.99, 999.99 EGP, EGP 999, etc.
        $priceText = str_replace(',', '', $priceText); // Remove thousand separators
        preg_match('/[\d]+\.?\d*/', $priceText, $matches);

        if (isset($matches[0])) {
            return (float) $matches[0];
        }

        return null;
    }

    /**
     * Extract image URL - Prioritizes larger images (>400px)
     *
     * @param Crawler $crawler
     * @param string|array $selectors
     * @return string|null
     */
    private function extractImage(Crawler $crawler, string|array $selectors): ?string
    {
        $selectors = is_array($selectors) ? $selectors : [$selectors];
        $candidates = [];

        // Collect all image candidates with their dimensions
        foreach ($selectors as $selector) {
            try {
                // Handle meta tags
                if (str_starts_with($selector, 'meta')) {
                    $content = $crawler->filter($selector)->first()->attr('content');
                    if ($content && filter_var($content, FILTER_VALIDATE_URL)) {
                        $candidates[] = [
                            'url' => $content,
                            'width' => $this->extractDimensionFromUrl($content) ?? 1000, // Meta images usually large
                        ];
                    }
                    continue;
                }

                // Process all matching elements, not just first
                $crawler->filter($selector)->each(function ($element) use (&$candidates) {
                    // Check srcset first (usually highest quality)
                    $srcset = $element->attr('srcset');
                    if ($srcset) {
                        $srcsetCandidates = $this->extractAllFromSrcset($srcset);
                        $candidates = array_merge($candidates, $srcsetCandidates);
                    }

                    // Check various data attributes (lazy loading)
                    $lazyAttrs = ['data-src', 'data-lazy-src', 'data-original', 'data-zoom-image'];
                    foreach ($lazyAttrs as $attr) {
                        $url = $element->attr($attr);
                        if ($url && $this->isValidImageUrl($url)) {
                            $candidates[] = [
                                'url' => $this->normalizeImageUrl($url),
                                'width' => $this->extractDimensionFromElement($element) ?? $this->extractDimensionFromUrl($url) ?? 500,
                            ];
                        }
                    }

                    // Check src attribute
                    $src = $element->attr('src');
                    if ($src && $this->isValidImageUrl($src)) {
                        $candidates[] = [
                            'url' => $this->normalizeImageUrl($src),
                            'width' => $this->extractDimensionFromElement($element) ?? $this->extractDimensionFromUrl($src) ?? 300,
                        ];
                    }
                });
            } catch (\Exception $e) {
                continue;
            }
        }

        if (empty($candidates)) {
            return null;
        }

        // Sort all candidates by width descending
        usort($candidates, function ($a, $b) {
            return $b['width'] - $a['width'];
        });

        // Filter out small images (< 400px)
        $largeCandidates = array_filter($candidates, function ($candidate) {
            return $candidate['width'] >= 400;
        });

        // If large images found, use the largest one
        if (!empty($largeCandidates)) {
            return array_values($largeCandidates)[0]['url'];
        }

        // Fallback to the largest available image even if < 400px
        return $candidates[0]['url'];
    }

    /**
     * Extract dimension from image element attributes
     *
     * @param Crawler $element
     * @return int|null
     */
    private function extractDimensionFromElement($element): ?int
    {
        try {
            $width = $element->attr('width');
            if ($width && is_numeric($width)) {
                return (int) $width;
            }

            $height = $element->attr('height');
            if ($height && is_numeric($height)) {
                return (int) $height;
            }
        } catch (\Exception $e) {
            // Ignore
        }

        return null;
    }

    /**
     * Extract dimension from URL patterns (e.g., image_800x600.jpg)
     *
     * @param string $url
     * @return int|null
     */
    private function extractDimensionFromUrl(string $url): ?int
    {
        // Pattern: 800x600, 800w, _800., w=800
        if (preg_match('/(\d{3,4})x(\d{3,4})/', $url, $matches)) {
            return max((int) $matches[1], (int) $matches[2]);
        }

        if (preg_match('/(\d{3,4})w/', $url, $matches)) {
            return (int) $matches[1];
        }

        if (preg_match('/_(\d{3,4})\./', $url, $matches)) {
            return (int) $matches[1];
        }

        if (preg_match('/[?&]w=(\d{3,4})/', $url, $matches)) {
            return (int) $matches[1];
        }

        return null;
    }

    /**
     * Extract all images from srcset with their widths
     *
     * @param string $srcset
     * @return array
     */
    private function extractAllFromSrcset(string $srcset): array
    {
        $sources = explode(',', $srcset);
        $candidates = [];

        foreach ($sources as $source) {
            $parts = preg_split('/\s+/', trim($source));
            $url = trim($parts[0]);

            if (empty($url)) {
                continue;
            }

            $width = 0;
            if (isset($parts[1])) {
                $descriptor = trim($parts[1]);
                
                if (str_ends_with($descriptor, 'w')) {
                    $width = (int) rtrim($descriptor, 'w');
                } elseif (str_ends_with($descriptor, 'x')) {
                    $density = (float) rtrim($descriptor, 'x');
                    $width = (int) ($density * 1000);
                }
            }

            if ($width === 0) {
                $width = $this->extractDimensionFromUrl($url) ?? 100;
            }

            $candidates[] = [
                'url' => $url,
                'width' => $width,
            ];
        }

        return $candidates;
    }

    /**
     * Check if URL is a valid image URL
     *
     * @param string $url
     * @return bool
     */
    private function isValidImageUrl(string $url): bool
    {
        // Handle protocol-relative URLs
        if (str_starts_with($url, '//')) {
            $url = 'https:' . $url;
        }

        // Handle relative URLs
        if (!str_starts_with($url, 'http')) {
            return false;
        }

        return filter_var($url, FILTER_VALIDATE_URL) !== false;
    }

    /**
     * Normalize image URL
     *
     * @param string $url
     * @return string
     */
    private function normalizeImageUrl(string $url): string
    {
        // Handle protocol-relative URLs
        if (str_starts_with($url, '//')) {
            return 'https:' . $url;
        }

        return $url;
    }

    /**
     * Extract product data from Jumia's JavaScript store
     *
     * @param Crawler $crawler
     * @return array
     */
    private function extractJumiaJsStore(Crawler $crawler): array
    {
        $data = [];
        
        try {
            // Find script tags and look for window.__STORE__ or similar patterns
            $crawler->filter('script')->each(function ($script) use (&$data) {
                $content = $script->text();
                
                // Look for window.__STORE__ = {...};
                if (strpos($content, 'window.__STORE__') !== false) {
                    try {
                        // Find the start of JSON after the = sign
                        $startPos = strpos($content, 'window.__STORE__');
                        $equalsPos = strpos($content, '=', $startPos);
                        
                        if ($equalsPos === false) {
                            return;
                        }
                        
                        // Start from after the = sign
                        $jsonStart = $equalsPos + 1;
                        $remaining = substr($content, $jsonStart);
                        
                        // Find the matching closing brace using bracket counting
                        $braceCount = 0;
                        $inString = false;
                        $escapeNext = false;
                        $jsonEnd = 0;
                        
                        for ($i = 0; $i < strlen($remaining); $i++) {
                            $char = $remaining[$i];
                            
                            if ($escapeNext) {
                                $escapeNext = false;
                                continue;
                            }
                            
                            if ($char === '\\') {
                                $escapeNext = true;
                                continue;
                            }
                            
                            if ($char === '"' && !$inString) {
                                $inString = true;
                                continue;
                            } elseif ($char === '"' && $inString) {
                                $inString = false;
                                continue;
                            }
                            
                            if (!$inString) {
                                if ($char === '{') {
                                    $braceCount++;
                                } elseif ($char === '}') {
                                    $braceCount--;
                                    if ($braceCount === 0) {
                                        $jsonEnd = $i + 1;
                                        break;
                                    }
                                }
                            }
                        }
                        
                        if ($jsonEnd === 0) {
                            return;
                        }
                        
                        $jsonString = substr($remaining, 0, $jsonEnd);
                        $json = json_decode($jsonString, true);
                        
                        if (!$json) {
                            return;
                        }
                        
                        // Extract from products array (Jumia structure)
                        if (isset($json['products']) && is_array($json['products']) && !empty($json['products'])) {
                            $product = $json['products'][0];
                            
                            if (isset($product['displayName']) && empty($data['title'])) {
                                $data['title'] = $product['displayName'];
                            } elseif (isset($product['name']) && empty($data['title'])) {
                                $data['title'] = $product['name'];
                            }
                            
                            if (isset($product['prices']['rawPrice']) && empty($data['price'])) {
                                $data['price'] = (float) str_replace(',', '', $product['prices']['rawPrice']);
                            } elseif (isset($product['prices']['price']) && empty($data['price'])) {
                                // Extract numeric value from "109.00 جنيه"
                                preg_match('/[\d.]+/', $product['prices']['price'], $priceMatch);
                                if (!empty($priceMatch[0])) {
                                    $data['price'] = (float) $priceMatch[0];
                                }
                            }
                            
                            if (isset($product['image']) && empty($data['image_url'])) {
                                $data['image_url'] = $product['image'];
                            }
                        }
                    } catch (\Exception $e) {
                        // Skip malformed JSON
                    }
                }
            });
        } catch (\Exception $e) {
            // No JS store found
        }
        
        return $data;
    }

    /**
     * Extract product data from JSON-LD structured data
     *
     * @param Crawler $crawler
     * @return array
     */
    private function extractJsonLd(Crawler $crawler): array
    {
        $data = [];
        
        try {
            // Find all script tags with type="application/ld+json"
            $crawler->filter('script[type="application/ld+json"]')->each(function ($script) use (&$data) {
                try {
                    $json = json_decode($script->text(), true);
                    
                    if (!$json) {
                        return;
                    }
                    
                    // Handle Product schema
                    if (isset($json['@type']) && $json['@type'] === 'Product') {
                        if (isset($json['name']) && empty($data['title'])) {
                            $data['title'] = $json['name'];
                        }
                        
                        if (isset($json['offers']['price']) && empty($data['price'])) {
                            $data['price'] = (float) $json['offers']['price'];
                        }
                        
                        if (isset($json['image']) && empty($data['image_url'])) {
                            $data['image_url'] = is_array($json['image']) ? $json['image'][0] : $json['image'];
                        }
                    }
                    
                    // Handle ItemList or nested structures
                    if (isset($json['@graph']) && is_array($json['@graph'])) {
                        foreach ($json['@graph'] as $item) {
                            if (isset($item['@type']) && $item['@type'] === 'Product') {
                                if (isset($item['name']) && empty($data['title'])) {
                                    $data['title'] = $item['name'];
                                }
                                
                                if (isset($item['offers']['price']) && empty($data['price'])) {
                                    $data['price'] = (float) $item['offers']['price'];
                                }
                                
                                if (isset($item['image']) && empty($data['image_url'])) {
                                    $data['image_url'] = is_array($item['image']) ? $item['image'][0] : $item['image'];
                                }
                            }
                        }
                    }
                } catch (\Exception $e) {
                    // Skip malformed JSON-LD
                }
            });
        } catch (\Exception $e) {
            // No JSON-LD found or error parsing
        }
        
        return $data;
    }

    /**
     * Extract currency from text
     *
     * @param string $text
     * @return string
     */
    public function extractCurrency(string $text): string
    {
        $currencyMap = [
            '$' => 'EGP',
            '€' => 'EUR',
            '£' => 'GBP',
            '¥' => 'JPY',
            'EGP' => 'EGP',
            'SAR' => 'SAR',
            'AED' => 'AED',
            'QAR' => 'QAR',
        ];

        foreach ($currencyMap as $symbol => $code) {
            if (str_contains($text, $symbol)) {
                return $code;
            }
        }

        return 'EGP'; // Default
    }
}
<?php

namespace Tests\Unit;

use App\Services\Scraping\ValidationService;
use Tests\TestCase;

class ValidationServiceTest extends TestCase
{
    protected ValidationService $validationService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->validationService = new ValidationService();
    }

    /**
     * Test 1: Validate complete and valid product data
     */
    public function test_validates_complete_product_data_successfully()
    {
        $data = [
            'title' => 'High Quality Product Title',
            'price' => 99.99,
            'image_url' => 'https://example.com/image.jpg',
            'source_url' => 'https://example.com/product/123',
            'domain' => 'example.com',
            'currency' => 'USD',
        ];

        $result = $this->validationService->validate($data);

        $this->assertTrue($result['is_valid']);
        $this->assertEquals(100, $result['quality_score']);
        $this->assertEmpty($result['errors']);
        $this->assertEmpty($result['warnings']);
    }

    /**
     * Test 2: Detect missing required fields
     */
    public function test_detects_missing_required_fields()
    {
        $data = [
            'title' => '',
            'price' => null,
            'image_url' => '',
            'source_url' => '',
            'domain' => '',
        ];

        $result = $this->validationService->validate($data);

        $this->assertFalse($result['is_valid']);
        $this->assertContains('Missing product title', $result['errors']);
        $this->assertContains('Missing price', $result['errors']);
        $this->assertContains('Missing source URL', $result['errors']);
        $this->assertLessThan(50, $result['quality_score']);
    }

    /**
     * Test 3: Validate price boundaries
     */
    public function test_validates_price_boundaries()
    {
        // Test invalid price (negative)
        $invalidData = [
            'title' => 'Test Product',
            'price' => -10,
            'source_url' => 'https://example.com/product',
        ];

        $result = $this->validationService->validate($invalidData);
        $this->assertFalse($result['is_valid']);
        $this->assertContains('Invalid price value', $result['errors']);

        // Test valid price using the isValidPrice method
        $this->assertTrue($this->validationService->isValidPrice(50.99));
        $this->assertTrue($this->validationService->isValidPrice(1000));
        $this->assertFalse($this->validationService->isValidPrice(-5));
        $this->assertFalse($this->validationService->isValidPrice('invalid'));
    }

    /**
     * Test 4: Validate currency codes
     */
    public function test_validates_currency_codes()
    {
        // Valid currencies
        $this->assertTrue($this->validationService->isValidCurrency('USD'));
        $this->assertTrue($this->validationService->isValidCurrency('EUR'));
        $this->assertTrue($this->validationService->isValidCurrency('EGP'));
        $this->assertTrue($this->validationService->isValidCurrency('egp')); // case insensitive

        // Invalid currencies
        $this->assertFalse($this->validationService->isValidCurrency('INVALID'));
        $this->assertFalse($this->validationService->isValidCurrency('XXX'));
        $this->assertFalse($this->validationService->isValidCurrency(''));
    }

    /**
     * Test 5: Generate consistent content hashes for deduplication
     */
    public function test_generates_consistent_content_hashes()
    {
        $data1 = [
            'title' => 'Product Title',
            'price' => 99.99,
            'source_url' => 'https://example.com/product/123',
        ];

        $data2 = [
            'title' => 'PRODUCT TITLE', // Different case
            'price' => 99.99,
            'source_url' => 'https://example.com/product/123',
        ];

        $data3 = [
            'title' => 'Product Title',
            'price' => 89.99, // Different price
            'source_url' => 'https://example.com/product/123',
        ];

        $hash1 = $this->validationService->generateContentHash($data1);
        $hash2 = $this->validationService->generateContentHash($data2);
        $hash3 = $this->validationService->generateContentHash($data3);

        // Same title (case insensitive) and URL should generate same hash
        $this->assertEquals($hash1, $hash2);
        
        // Different price should generate different hash
        $this->assertNotEquals($hash1, $hash3);
        
        // Hash should be 64 characters (SHA-256)
        $this->assertEquals(64, strlen($hash1));
    }
}

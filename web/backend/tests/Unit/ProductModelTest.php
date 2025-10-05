<?php

namespace Tests\Unit;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductModelTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test 1: Product quality score calculations
     */
    public function test_quality_score_methods()
    {
        // High quality product
        $highQualityProduct = Product::factory()->create([
            'quality_score' => 85,
        ]);
        $this->assertTrue($highQualityProduct->isHighQuality());
        $this->assertFalse($highQualityProduct->isLowQuality());

        // Low quality product
        $lowQualityProduct = Product::factory()->create([
            'quality_score' => 45,
        ]);
        $this->assertFalse($lowQualityProduct->isHighQuality());
        $this->assertTrue($lowQualityProduct->isLowQuality());

        // Medium quality product
        $mediumQualityProduct = Product::factory()->create([
            'quality_score' => 70,
        ]);
        $this->assertFalse($mediumQualityProduct->isHighQuality());
        $this->assertFalse($mediumQualityProduct->isLowQuality());
    }

    /**
     * Test 2: Formatted price attribute
     */
    public function test_formatted_price_attribute()
    {
        $product = Product::factory()->create([
            'price' => 1234.56,
            'currency' => 'USD',
        ]);

        $this->assertEquals('USD 1,234.56', $product->formatted_price);

        // Test product without price
        $productNoPrice = Product::factory()->create([
            'price' => null,
        ]);
        $this->assertEquals('N/A', $productNoPrice->formatted_price);
    }

    /**
     * Test 3: Validation errors and warnings
     */
    public function test_validation_errors_and_warnings()
    {
        // Product with no validation errors
        $validProduct = Product::factory()->create([
            'is_valid' => true,
            'validation_errors' => null,
        ]);
        $this->assertTrue($validProduct->isValid());
        $this->assertFalse($validProduct->hasWarnings());

        // Product with validation errors
        $invalidProduct = Product::factory()->create([
            'is_valid' => false,
            'validation_errors' => json_encode(['Missing price', 'Invalid image URL']),
        ]);
        $this->assertFalse($invalidProduct->isValid());
        $this->assertTrue($invalidProduct->hasWarnings());
    }

    /**
     * Test 4: Query scopes
     */
    public function test_query_scopes()
    {
        // Create test data
        Product::factory()->create(['is_valid' => true, 'quality_score' => 85, 'domain' => 'example.com', 'price' => 100]);
        Product::factory()->create(['is_valid' => false, 'quality_score' => 45, 'domain' => 'test.com', 'price' => 200]);
        Product::factory()->create(['is_valid' => true, 'quality_score' => 90, 'domain' => 'example.com', 'price' => 150]);

        // Test valid scope
        $this->assertEquals(2, Product::valid()->count());

        // Test invalid scope
        $this->assertEquals(1, Product::invalid()->count());

        // Test domain scope
        $this->assertEquals(2, Product::domain('example.com')->count());

        // Test minQuality scope
        $this->assertEquals(2, Product::minQuality(80)->count());

        // Test priceRange scope
        $this->assertEquals(2, Product::priceRange(100, 150)->count());
    }

    /**
     * Test 5: Scrape count and duplicate detection
     */
    public function test_scrape_count_and_duplicate_detection()
    {
        $product = Product::factory()->create([
            'scrape_count' => 1,
        ]);

        // Initially not a duplicate
        $this->assertFalse($product->isDuplicate());
        $this->assertEquals('First scrape', $product->duplicate_status);

        // Increment scrape count
        $product->incrementScrapeCount();
        $product->refresh();

        $this->assertEquals(2, $product->scrape_count);
        $this->assertTrue($product->isDuplicate());
        $this->assertEquals('Scraped 2 times', $product->duplicate_status);
        $this->assertNotNull($product->last_updated_at);
    }
}

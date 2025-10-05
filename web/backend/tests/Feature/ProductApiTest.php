<?php

namespace Tests\Feature;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductApiTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Feature Test 1: List products with pagination
     */
    public function test_can_list_products_with_pagination()
    {
        // Create 35 products
        Product::factory()->count(35)->create();

        $response = $this->getJson('/api/v1/products?per_page=10');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => [
                        'id',
                        'title',
                        'price',
                        'currency',
                        'formatted_price',
                        'image_url',
                        'source_url',
                        'domain',
                        'is_valid',
                        'quality_score',
                    ]
                ],
                'links',
                'meta' => [
                    'current_page',
                    'last_page',
                    'per_page',
                    'total',
                ]
            ]);

        $this->assertEquals(10, count($response->json('data')));
        $this->assertEquals(35, $response->json('meta.total'));
    }

    /**
     * Feature Test 2: Filter products by domain
     */
    public function test_can_filter_products_by_domain()
    {
        Product::factory()->count(5)->create(['domain' => 'amazon.com']);
        Product::factory()->count(3)->create(['domain' => 'ebay.com']);

        $response = $this->getJson('/api/v1/products?domain=amazon.com');

        $response->assertStatus(200);
        $this->assertEquals(5, count($response->json('data')));
        
        foreach ($response->json('data') as $product) {
            $this->assertEquals('amazon.com', $product['domain']);
        }
    }

    /**
     * Feature Test 3: Filter products by price range
     */
    public function test_can_filter_products_by_price_range()
    {
        Product::factory()->create(['price' => 50.00]);
        Product::factory()->create(['price' => 150.00]);
        Product::factory()->create(['price' => 250.00]);
        Product::factory()->create(['price' => 350.00]);

        $response = $this->getJson('/api/v1/products?min_price=100&max_price=300');

        $response->assertStatus(200);
        $this->assertEquals(2, count($response->json('data')));
        
        foreach ($response->json('data') as $product) {
            $this->assertGreaterThanOrEqual(100, $product['price']);
            $this->assertLessThanOrEqual(300, $product['price']);
        }
    }

    /**
     * Feature Test 4: Get product statistics
     */
    public function test_can_get_product_statistics()
    {
        // Create products with different quality scores
        Product::factory()->count(5)->create(['quality_score' => 85, 'is_valid' => true]);
        Product::factory()->count(3)->create(['quality_score' => 70, 'is_valid' => true]);
        Product::factory()->count(2)->create(['quality_score' => 45, 'is_valid' => false]);

        $response = $this->getJson('/api/v1/products/stats');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'total_products',
                'valid_products',
                'avg_quality_score',
                'quality_distribution' => [
                    'high',
                    'medium',
                    'low',
                ],
                'by_domain',
                'by_currency',
                'recent_activity' => [
                    'today',
                    'this_week',
                    'this_month',
                ],
            ]);

        $this->assertEquals(10, $response->json('total_products'));
        $this->assertEquals(8, $response->json('valid_products'));
        $this->assertEquals(5, $response->json('quality_distribution.high'));
        $this->assertEquals(3, $response->json('quality_distribution.medium'));
        $this->assertEquals(2, $response->json('quality_distribution.low'));
    }

    /**
     * Feature Test 5: Search products by title
     */
    public function test_can_search_products_by_title()
    {
        Product::factory()->create(['title' => 'iPhone 15 Pro Max']);
        Product::factory()->create(['title' => 'Samsung Galaxy S24']);
        Product::factory()->create(['title' => 'iPhone 14 Pro']);
        Product::factory()->create(['title' => 'MacBook Pro M3']);

        $response = $this->getJson('/api/v1/products?search=iPhone');

        $response->assertStatus(200);
        $this->assertEquals(2, count($response->json('data')));
        
        foreach ($response->json('data') as $product) {
            $this->assertStringContainsStringIgnoringCase('iPhone', $product['title']);
        }
    }
}

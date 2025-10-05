<?php

namespace Tests\Feature;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductResourceTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Feature Test 1: Get single product with details
     */
    public function test_can_get_single_product_with_details()
    {
        $product = Product::factory()->create([
            'title' => 'Test Product',
            'price' => 99.99,
            'currency' => 'USD',
            'is_valid' => true,
            'quality_score' => 90,
        ]);

        $response = $this->getJson("/api/v1/products/{$product->id}");

        $response->assertStatus(200)
            ->assertJson([
                'data' => [
                    'id' => $product->id,
                    'title' => 'Test Product',
                    'price' => 99.99,
                    'currency' => 'USD',
                    'is_valid' => true,
                    'quality_score' => 90,
                    'is_high_quality' => true,
                ]
            ])
            ->assertJsonStructure([
                'data' => [
                    'id',
                    'title',
                    'price',
                    'formatted_price',
                    'domain_url',
                    'validation_errors',
                    'scraped_at',
                    'created_at',
                    'updated_at',
                ]
            ]);
    }

    /**
     * Feature Test 2: Product not found returns 404
     */
    public function test_returns_404_for_non_existent_product()
    {
        $response = $this->getJson('/api/v1/products/99999');

        $response->assertStatus(404);
    }

    /**
     * Feature Test 3: Filter by validity status
     */
    public function test_can_filter_by_validity_status()
    {
        Product::factory()->count(7)->create(['is_valid' => true]);
        Product::factory()->count(3)->create(['is_valid' => false]);

        // Get valid products
        $validResponse = $this->getJson('/api/v1/products?is_valid=true');
        $validResponse->assertStatus(200);
        $this->assertEquals(7, count($validResponse->json('data')));

        // Get invalid products
        $invalidResponse = $this->getJson('/api/v1/products?is_valid=false');
        $invalidResponse->assertStatus(200);
        $this->assertEquals(3, count($invalidResponse->json('data')));
    }

    /**
     * Feature Test 4: Filter by minimum quality score
     */
    public function test_can_filter_by_minimum_quality_score()
    {
        Product::factory()->create(['quality_score' => 95]);
        Product::factory()->create(['quality_score' => 85]);
        Product::factory()->create(['quality_score' => 75]);
        Product::factory()->create(['quality_score' => 65]);
        Product::factory()->create(['quality_score' => 45]);

        $response = $this->getJson('/api/v1/products?min_quality=70');

        $response->assertStatus(200);
        $this->assertEquals(3, count($response->json('data')));
        
        foreach ($response->json('data') as $product) {
            $this->assertGreaterThanOrEqual(70, $product['quality_score']);
        }
    }

    /**
     * Feature Test 5: Get products by domain endpoint
     */
    public function test_can_get_products_by_domain_endpoint()
    {
        Product::factory()->count(8)->create(['domain' => 'example.com', 'quality_score' => 85]);
        Product::factory()->count(2)->create(['domain' => 'example.com', 'quality_score' => 45]);
        Product::factory()->count(5)->create(['domain' => 'other.com']);

        $response = $this->getJson('/api/v1/products/domains/example.com');

        $response->assertStatus(200);
        $this->assertEquals(10, count($response->json('data')));
        
        foreach ($response->json('data') as $product) {
            $this->assertEquals('example.com', $product['domain']);
        }

        // Test with quality filter
        $filteredResponse = $this->getJson('/api/v1/products/domains/example.com?min_quality=70');
        $filteredResponse->assertStatus(200);
        $this->assertEquals(8, count($filteredResponse->json('data')));
    }
}

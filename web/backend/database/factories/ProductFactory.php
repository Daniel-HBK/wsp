<?php

namespace Database\Factories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Product>
 */
class ProductFactory extends Factory
{
    protected $model = Product::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(6),
            'price' => fake()->randomFloat(2, 10, 5000),
            'currency' => fake()->randomElement(['USD', 'EUR', 'GBP', 'EGP']),
            'image_url' => fake()->imageUrl(640, 480, 'products'),
            'source_url' => fake()->url(),
            'domain' => fake()->domainName(),
            'canonical_url' => fake()->url(),
            'content_hash' => fake()->sha256(),
            'scraped_at' => fake()->dateTimeBetween('-1 month', 'now'),
            'last_updated_at' => fake()->dateTimeBetween('-1 month', 'now'),
            'scrape_count' => fake()->numberBetween(1, 5),
            'is_valid' => fake()->boolean(80), // 80% valid
            'quality_score' => fake()->numberBetween(40, 100),
            'validation_errors' => null,
        ];
    }

    /**
     * Indicate that the product is valid.
     */
    public function valid(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_valid' => true,
            'quality_score' => fake()->numberBetween(80, 100),
            'validation_errors' => null,
        ]);
    }

    /**
     * Indicate that the product is invalid.
     */
    public function invalid(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_valid' => false,
            'quality_score' => fake()->numberBetween(0, 59),
            'validation_errors' => json_encode(['Missing price', 'Invalid image URL']),
        ]);
    }

    /**
     * Indicate that the product is high quality.
     */
    public function highQuality(): static
    {
        return $this->state(fn (array $attributes) => [
            'quality_score' => fake()->numberBetween(80, 100),
        ]);
    }

    /**
     * Indicate that the product is low quality.
     */
    public function lowQuality(): static
    {
        return $this->state(fn (array $attributes) => [
            'quality_score' => fake()->numberBetween(0, 59),
        ]);
    }
}

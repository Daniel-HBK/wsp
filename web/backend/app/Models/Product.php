<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'title',
        'price',
        'currency',
        'image_url',
        'source_url',
        'domain',
        'canonical_url',
        'content_hash',
        'scraped_at',
        'last_updated_at',
        'scrape_count',
        'is_valid',
        'quality_score',
        'validation_errors',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'price' => 'decimal:2',
        'scraped_at' => 'datetime',
        'last_updated_at' => 'datetime',
        'scrape_count' => 'integer',
        'is_valid' => 'boolean',
        'quality_score' => 'integer',
        'validation_errors' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the task items associated with this product.
     */
    public function taskItems(): HasMany
    {
        return $this->hasMany(TaskItem::class);
    }

    /**
     * Check if the product is valid.
     */
    public function isValid(): bool
    {
        return $this->is_valid;
    }

    /**
     * Check if the product has warnings.
     */
    public function hasWarnings(): bool
    {
        return !empty($this->validation_errors);
    }

    /**
     * Check if the product has a high quality score.
     */
    public function isHighQuality(): bool
    {
        return $this->quality_score >= 80;
    }

    /**
     * Check if the product has a low quality score.
     */
    public function isLowQuality(): bool
    {
        return $this->quality_score < 60;
    }

    /**
     * Get formatted price with currency.
     */
    public function getFormattedPriceAttribute(): string
    {
        if (!$this->price) {
            return 'N/A';
        }

        return $this->currency . ' ' . number_format($this->price, 2);
    }

    /**
     * Get the domain's base URL.
     */
    public function getDomainUrlAttribute(): string
    {
        return 'https://' . $this->domain;
    }

    /**
     * Get translated validation errors.
     */
    public function getTranslatedValidationErrorsAttribute(): array
    {
        $errors = $this->validation_errors ?? [];
        
        if (empty($errors)) {
            return [];
        }

        // Translation mapping
        $translations = [
            'Missing product title' => __('products.validation.missing_title'),
            'Title too short (possibly incomplete)' => __('products.validation.title_too_short'),
            'Title too long (possibly contains extra text)' => __('products.validation.title_too_long'),
            'Missing price' => __('products.validation.missing_price'),
            'Invalid price value' => __('products.validation.invalid_price'),
            'Unusually high price - needs manual review' => __('products.validation.price_too_high'),
            'Unusually low price - needs manual review' => __('products.validation.price_too_low'),
            'Missing product image' => __('products.validation.missing_image'),
            'Invalid image URL' => __('products.validation.invalid_image_url'),
            'Missing source URL' => __('products.validation.missing_source_url'),
            'Invalid source URL' => __('products.validation.invalid_source_url'),
            'Missing domain information' => __('products.validation.missing_domain'),
        ];

        return array_map(function ($error) use ($translations) {
            return $translations[$error] ?? $error;
        }, $errors);
    }

    /**
     * Scope a query to only include valid products.
     */
    public function scopeValid($query)
    {
        return $query->where('is_valid', true);
    }

    /**
     * Scope a query to only include invalid products.
     */
    public function scopeInvalid($query)
    {
        return $query->where('is_valid', false);
    }

    /**
     * Scope a query to filter by domain.
     */
    public function scopeDomain($query, string $domain)
    {
        return $query->where('domain', $domain);
    }

    /**
     * Scope a query to filter by minimum quality score.
     */
    public function scopeMinQuality($query, int $minScore)
    {
        return $query->where('quality_score', '>=', $minScore);
    }

    /**
     * Scope a query to filter by price range.
     */
    public function scopePriceRange($query, ?float $minPrice = null, ?float $maxPrice = null)
    {
        if ($minPrice !== null) {
            $query->where('price', '>=', $minPrice);
        }

        if ($maxPrice !== null) {
            $query->where('price', '<=', $maxPrice);
        }

        return $query;
    }

    /**
     * Scope a query to search by title.
     */
    public function scopeSearch($query, string $search)
    {
        return $query->where('title', 'LIKE', '%' . $search . '%');
    }

    /**
     * Scope a query to order by most recent.
     */
    public function scopeRecent($query)
    {
        return $query->orderBy('scraped_at', 'desc');
    }

    /**
     * Scope a query to order by quality score.
     */
    public function scopeOrderByQuality($query, string $direction = 'desc')
    {
        return $query->orderBy('quality_score', $direction);
    }

    /**
     * Increment the scrape count.
     */
    public function incrementScrapeCount(): void
    {
        $this->increment('scrape_count');
        $this->update(['last_updated_at' => now()]);
    }

    /**
     * Check if this product has been scraped multiple times (is a duplicate).
     */
    public function isDuplicate(): bool
    {
        return $this->scrape_count > 1;
    }

    /**
     * Get duplicate status label.
     */
    public function getDuplicateStatusAttribute(): string
    {
        if ($this->scrape_count > 1) {
            return "Scraped {$this->scrape_count} times";
        }
        return 'First scrape';
    }
}

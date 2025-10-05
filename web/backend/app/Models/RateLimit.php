<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RateLimit extends Model
{
    use HasFactory;

    /**
     * Indicates if the model should use timestamps.
     *
     * @var bool
     */
    public $timestamps = false;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'domain',
        'window_start',
        'request_count',
        'limit_per_minute',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'window_start' => 'datetime',
        'request_count' => 'integer',
        'limit_per_minute' => 'integer',
        'updated_at' => 'datetime',
    ];

    /**
     * The "booted" method of the model.
     */
    protected static function booted(): void
    {
        static::creating(function ($rateLimit) {
            $rateLimit->updated_at = now();
        });

        static::updating(function ($rateLimit) {
            $rateLimit->updated_at = now();
        });
    }

    /**
     * Check if the rate limit has been exceeded.
     */
    public function isExceeded(): bool
    {
        return $this->request_count >= $this->limit_per_minute;
    }

    /**
     * Check if the rate limit window is still active.
     */
    public function isActive(): bool
    {
        return $this->window_start->isCurrentMinute();
    }

    /**
     * Get the remaining requests allowed.
     */
    public function getRemainingAttribute(): int
    {
        return max(0, $this->limit_per_minute - $this->request_count);
    }

    /**
     * Get the usage percentage.
     */
    public function getUsagePercentageAttribute(): float
    {
        if ($this->limit_per_minute === 0) {
            return 0;
        }

        return round(($this->request_count / $this->limit_per_minute) * 100, 2);
    }

    /**
     * Scope a query to only include active rate limits.
     */
    public function scopeActive($query)
    {
        return $query->where('window_start', '>=', now()->startOfMinute());
    }

    /**
     * Scope a query to filter by domain.
     */
    public function scopeDomain($query, string $domain)
    {
        return $query->where('domain', $domain);
    }

    /**
     * Scope a query to only include exceeded rate limits.
     */
    public function scopeExceeded($query)
    {
        return $query->whereRaw('request_count >= limit_per_minute');
    }
}

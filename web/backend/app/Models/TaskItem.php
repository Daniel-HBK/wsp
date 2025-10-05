<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TaskItem extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'task_id',
        'item_ref',
        'item_hash',
        'status',
        'attempts',
        'latency_ms',
        'http_status',
        'product_id',
        'error_message',
        'error_type',
        'raw_html',
        'raw_html_expires_at',
        'processed_at',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'task_id' => 'integer',
        'attempts' => 'integer',
        'latency_ms' => 'integer',
        'http_status' => 'integer',
        'product_id' => 'integer',
        'raw_html_expires_at' => 'datetime',
        'processed_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the task that owns the task item.
     */
    public function task(): BelongsTo
    {
        return $this->belongsTo(Task::class);
    }

    /**
     * Get the product associated with this task item.
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Get the scraping logs for this task item.
     */
    public function logs()
    {
        return $this->hasMany(ScrapingLog::class);
    }

    /**
     * Check if the item has failed.
     */
    public function isFailed(): bool
    {
        return $this->status === 'failed';
    }

    /**
     * Check if the item was successful.
     */
    public function isSuccess(): bool
    {
        return $this->status === 'success';
    }

    /**
     * Check if the item is pending.
     */
    public function isPending(): bool
    {
        return $this->status === 'pending';
    }

    /**
     * Check if the item is processing.
     */
    public function isProcessing(): bool
    {
        return $this->status === 'processing';
    }

    /**
     * Check if the item can be retried.
     */
    public function canRetry(): bool
    {
        return $this->isFailed() && $this->attempts < $this->task->max_attempts;
    }

    /**
     * Check if raw HTML has expired.
     */
    public function isRawHtmlExpired(): bool
    {
        return $this->raw_html_expires_at && $this->raw_html_expires_at->isPast();
    }

    /**
     * Scope a query to only include items with a specific status.
     */
    public function scopeStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Scope a query to only include failed items.
     */
    public function scopeFailed($query)
    {
        return $query->where('status', 'failed');
    }

    /**
     * Scope a query to only include successful items.
     */
    public function scopeSuccess($query)
    {
        return $query->where('status', 'success');
    }

    /**
     * Scope a query to only include pending items.
     */
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    /**
     * Scope a query to only include items with expired raw HTML.
     */
    public function scopeExpiredRawHtml($query)
    {
        return $query->whereNotNull('raw_html_expires_at')
            ->where('raw_html_expires_at', '<', now());
    }
}

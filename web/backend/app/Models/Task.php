<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Task extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'type',
        'status',
        'payload',
        'config',
        'total_items',
        'succeeded',
        'failed',
        'skipped',
        'progress_percent',
        'idempotency_key',
        'request_id',
        'trace_id',
        'attempts',
        'max_attempts',
        'result_summary',
        'error_message',
        'started_at',
        'finished_at',
        'estimated_completion_at',
        'soft_timeout_seconds',
        'hard_timeout_seconds',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'payload' => 'array',
        'config' => 'array',
        'result_summary' => 'array',
        'total_items' => 'integer',
        'succeeded' => 'integer',
        'failed' => 'integer',
        'skipped' => 'integer',
        'progress_percent' => 'decimal:2',
        'attempts' => 'integer',
        'max_attempts' => 'integer',
        'soft_timeout_seconds' => 'integer',
        'hard_timeout_seconds' => 'integer',
        'started_at' => 'datetime',
        'finished_at' => 'datetime',
        'estimated_completion_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the task items for this task.
     */
    public function items(): HasMany
    {
        return $this->hasMany(TaskItem::class);
    }

    /**
     * Get the scraping logs for this task.
     */
    public function logs(): HasMany
    {
        return $this->hasMany(ScrapingLog::class);
    }

    /**
     * Check if the task is running.
     */
    public function isRunning(): bool
    {
        return $this->status === 'running';
    }

    /**
     * Check if the task is completed.
     */
    public function isCompleted(): bool
    {
        return in_array($this->status, ['completed', 'failed', 'cancelled']);
    }

    /**
     * Check if the task can be retried.
     */
    public function canRetry(): bool
    {
        return $this->failed > 0 && $this->status !== 'running';
    }

    /**
     * Get the pending items count.
     */
    public function getPendingCountAttribute(): int
    {
        return $this->total_items - ($this->succeeded + $this->failed + $this->skipped);
    }

    /**
     * Get the success rate percentage.
     */
    public function getSuccessRateAttribute(): float
    {
        if ($this->total_items === 0) {
            return 0;
        }

        return round(($this->succeeded / $this->total_items) * 100, 2);
    }

    /**
     * Scope a query to only include tasks with a specific status.
     */
    public function scopeStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Scope a query to only include tasks with a specific type.
     */
    public function scopeType($query, string $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Scope a query to only include running tasks.
     */
    public function scopeRunning($query)
    {
        return $query->where('status', 'running');
    }

    /**
     * Scope a query to only include completed tasks.
     */
    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    /**
     * Scope a query to only include failed tasks.
     */
    public function scopeFailed($query)
    {
        return $query->where('status', 'failed');
    }

    /**
     * Scope a query to search tasks by ID, request_id, or trace_id.
     */
    public function scopeSearch($query, string $search)
    {
        return $query->where(function ($q) use ($search) {
            $q->where('id', 'like', "%{$search}%")
              ->orWhere('request_id', 'like', "%{$search}%")
              ->orWhere('trace_id', 'like', "%{$search}%");
        });
    }

    /**
     * Get the count of duplicate products in this task.
     * A duplicate is when a product was scraped that already existed (scrape_count > 1).
     */
    public function getDuplicateCount(): int
    {
        return $this->items()
            ->whereNotNull('product_id')
            ->with('product')
            ->get()
            ->filter(function ($item) {
                return $item->product && $item->product->scrape_count > 1;
            })
            ->count();
    }

    /**
     * Recalculate progress counters from actual item statuses.
     * Use this after manually changing item statuses (e.g., retry).
     */
    public function recalculateProgress(): void
    {
        $statusCounts = $this->items()
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        $succeeded = $statusCounts->get('success', 0);
        $failed = $statusCounts->get('failed', 0);
        $skipped = $statusCounts->get('skipped', 0);
        $completed = $succeeded + $failed + $skipped;

        $this->update([
            'succeeded' => $succeeded,
            'failed' => $failed,
            'skipped' => $skipped,
            'progress_percent' => $this->total_items > 0 
                ? round(($completed / $this->total_items) * 100, 2)
                : 0,
        ]);
    }
}

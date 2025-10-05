<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ScrapingLog extends Model
{
    use HasFactory;

    /**
     * Indicates if the model should be timestamped.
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
        'task_id',
        'task_item_id',
        'level',
        'message',
        'context',
        'request_id',
        'trace_id',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'task_id' => 'integer',
        'task_item_id' => 'integer',
        'context' => 'array',
        'created_at' => 'datetime',
    ];

    /**
     * The "booted" method of the model.
     */
    protected static function booted(): void
    {
        static::creating(function ($log) {
            $log->created_at = now();
        });
    }

    /**
     * Get the task that owns the log.
     */
    public function task(): BelongsTo
    {
        return $this->belongsTo(Task::class);
    }

    /**
     * Get the task item that owns the log.
     */
    public function taskItem(): BelongsTo
    {
        return $this->belongsTo(TaskItem::class);
    }

    /**
     * Check if the log level is error or critical.
     */
    public function isError(): bool
    {
        return in_array($this->level, ['error', 'critical']);
    }

    /**
     * Check if the log level is warning.
     */
    public function isWarning(): bool
    {
        return $this->level === 'warning';
    }

    /**
     * Check if the log level is info.
     */
    public function isInfo(): bool
    {
        return $this->level === 'info';
    }

    /**
     * Check if the log level is debug.
     */
    public function isDebug(): bool
    {
        return $this->level === 'debug';
    }

    /**
     * Scope a query to only include logs with a specific level.
     */
    public function scopeLevel($query, string $level)
    {
        return $query->where('level', $level);
    }

    /**
     * Scope a query to only include error logs.
     */
    public function scopeErrors($query)
    {
        return $query->whereIn('level', ['error', 'critical']);
    }

    /**
     * Scope a query to only include warning logs.
     */
    public function scopeWarnings($query)
    {
        return $query->where('level', 'warning');
    }

    /**
     * Scope a query to filter by trace ID.
     */
    public function scopeTraceId($query, string $traceId)
    {
        return $query->where('trace_id', $traceId);
    }

    /**
     * Scope a query to filter by request ID.
     */
    public function scopeRequestId($query, string $requestId)
    {
        return $query->where('request_id', $requestId);
    }

    /**
     * Scope a query to only include recent logs.
     */
    public function scopeRecent($query)
    {
        return $query->orderBy('created_at', 'desc');
    }
}

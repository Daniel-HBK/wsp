<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TaskResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'status' => $this->status,
            
            // Progress
            'progress' => [
                'total' => $this->total_items,
                'succeeded' => $this->succeeded,
                'failed' => $this->failed,
                'skipped' => $this->skipped,
                'pending' => $this->total_items - ($this->succeeded + $this->failed + $this->skipped),
                'percent' => (float) $this->progress_percent,
                'duplicates' => $this->getDuplicateCount(),
                'new_products' => $this->succeeded - $this->getDuplicateCount(),
            ],
            
            // Configuration
            'config' => $this->config,
            
            // Identifiers
            'idempotency_key' => $this->idempotency_key,
            'request_id' => $this->request_id,
            'trace_id' => $this->trace_id,
            
            // Results
            'result_summary' => $this->result_summary,
            'error_message' => $this->error_message,
            
            // Timing
            'started_at' => $this->started_at?->toIso8601String(),
            'finished_at' => $this->finished_at?->toIso8601String(),
            'estimated_completion_at' => $this->estimated_completion_at?->toIso8601String(),
            'duration_seconds' => $this->started_at && $this->finished_at 
                ? $this->started_at->diffInSeconds($this->finished_at) 
                : null,
            
            // Items (if loaded)
            'items' => TaskItemResource::collection($this->whenLoaded('items')),
            
            // Timestamps
            'created_at' => $this->created_at->toIso8601String(),
            'updated_at' => $this->updated_at->toIso8601String(),
        ];
    }
}

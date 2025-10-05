<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TaskItemResource extends JsonResource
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
            'url' => $this->item_ref,
            'status' => $this->status,
            'attempts' => $this->attempts,
            
            // Performance
            'latency_ms' => $this->latency_ms,
            'http_status' => $this->http_status,
            
            // Results
            'product_id' => $this->product_id,
            'product' => new ProductResource($this->whenLoaded('product')),
            
            // Errors
            'error_message' => $this->error_message,
            'error_type' => $this->error_type,
            
            // Raw HTML (only if requested)
            'raw_html' => $this->when(
                $request->boolean('include_raw_html') && $this->raw_html,
                $this->raw_html
            ),
            'raw_html_expires_at' => $this->raw_html_expires_at?->toIso8601String(),
            
            // Timing
            'processed_at' => $this->processed_at?->toIso8601String(),
            'created_at' => $this->created_at->toIso8601String(),
            'updated_at' => $this->updated_at->toIso8601String(),
        ];
    }
}

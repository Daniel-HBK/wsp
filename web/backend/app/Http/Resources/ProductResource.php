<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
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
            'title' => $this->title,
            'price' => $this->price ? (float) $this->price : null,
            'currency' => $this->currency,
            'formatted_price' => $this->formatted_price,
            'image_url' => $this->image_url,
            'source_url' => $this->source_url,
            'canonical_url' => $this->canonical_url,
            'domain' => $this->domain,
            'domain_url' => $this->domain_url,
            
            // Quality
            'is_valid' => $this->is_valid,
            'quality_score' => $this->quality_score,
            'validation_errors' => $this->validation_errors,
            'has_warnings' => $this->hasWarnings(),
            'is_high_quality' => $this->isHighQuality(),
            
            // Metadata
            'scrape_count' => $this->scrape_count,
            'scraped_at' => $this->scraped_at->toIso8601String(),
            'last_updated_at' => $this->last_updated_at->toIso8601String(),
            
            // Task items (if loaded)
            'task_items' => TaskItemResource::collection($this->whenLoaded('taskItems')),
            
            // Timestamps
            'created_at' => $this->created_at->toIso8601String(),
            'updated_at' => $this->updated_at->toIso8601String(),
        ];
    }
}
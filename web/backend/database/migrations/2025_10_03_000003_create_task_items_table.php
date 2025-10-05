<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('task_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('task_id')->constrained()->onDelete('cascade');
            
            // Item Reference (URL)
            $table->string('item_ref', 2048)->comment('The URL to scrape');
            $table->string('item_hash', 64)->comment('SHA-256 hash of URL');
            
            // Status & Attempts
            $table->enum('status', ['pending', 'processing', 'success', 'failed', 'skipped'])
                ->default('pending');
            $table->unsignedInteger('attempts')->default(0);
            
            // Performance Metrics
            $table->unsignedInteger('latency_ms')->nullable()->comment('Response time in milliseconds');
            $table->unsignedInteger('http_status')->nullable()->comment('HTTP status code');
            
            // Results
            $table->foreignId('product_id')->nullable()->constrained()->nullOnDelete();
            $table->text('error_message')->nullable();
            $table->string('error_type', 100)->nullable()->comment('timeout, rate_limit, parse_error, etc');
            
            // Optional: Raw HTML Storage (with TTL)
            $table->longText('raw_html')->nullable();
            $table->timestamp('raw_html_expires_at')->nullable();
            
            // Timing
            $table->timestamp('processed_at')->nullable();
            $table->timestamps();
            
            // Indexes
            $table->index('task_id');
            $table->index(['task_id', 'status']);
            $table->index('item_hash');
            $table->index('error_type');
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('task_items');
    }
};

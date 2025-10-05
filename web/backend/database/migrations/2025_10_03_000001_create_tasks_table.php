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
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();

            // Task Type & Status
            $table->enum('type', ['single_url', 'bulk_scrape', 'file_upload']);
            $table->enum('status', ['pending', 'running', 'completed', 'failed', 'cancelled'])
                ->default('pending');

            // Payload & Configuration
            $table->json('payload')->comment('URLs array and other input data');
            $table->json('config')->comment('Scraping configuration options');

            // Progress Tracking
            $table->unsignedInteger('total_items')->default(0);
            $table->unsignedInteger('succeeded')->default(0);
            $table->unsignedInteger('failed')->default(0);
            $table->unsignedInteger('skipped')->default(0);
            $table->decimal('progress_percent', 5, 2)->default(0.00);

            // Reliability & Idempotency
            $table->string('idempotency_key', 64)->unique();
            $table->string('request_id', 64)->comment('X-Request-ID from client');
            $table->string('trace_id', 64)->comment('Internal tracing ID');
            $table->unsignedInteger('attempts')->default(0);
            $table->unsignedInteger('max_attempts')->default(3);

            // Results & Errors
            $table->json('result_summary')->nullable()->comment('Aggregated results');
            $table->text('error_message')->nullable();

            // Timing & Timeouts
            $table->timestamp('started_at')->nullable();
            $table->timestamp('finished_at')->nullable();
            $table->timestamp('estimated_completion_at')->nullable();
            $table->unsignedInteger('soft_timeout_seconds')->default(3600)->comment('1 hour');
            $table->unsignedInteger('hard_timeout_seconds')->default(7200)->comment('2 hours');

            // Timestamps
            $table->timestamps();

            // Indexes
            $table->index('status');
            $table->index('created_at');
            $table->index(['type', 'status']);
            $table->index('request_id');
            $table->index('trace_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};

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
        Schema::create('scraping_analytics', function (Blueprint $table) {
            $table->id();

            // Time & Domain
            $table->date('date');
            $table->string('domain', 255);

            // Metrics
            $table->unsignedInteger('tasks_count')->default(0);
            $table->unsignedInteger('products_count')->default(0);
            $table->unsignedInteger('success_count')->default(0);
            $table->unsignedInteger('failure_count')->default(0);

            // Performance
            $table->unsignedInteger('avg_latency_ms')->nullable();
            $table->decimal('total_bandwidth_mb', 10, 2)->nullable();

            // Timestamps
            $table->timestamps();

            // Constraints
            $table->unique(['date', 'domain']);
            $table->index('date');
            $table->index('domain');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('scraping_analytics');
    }
};

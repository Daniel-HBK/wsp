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
        Schema::create('rate_limits', function (Blueprint $table) {
            $table->id();
            
            // Domain-based rate limiting
            $table->string('domain', 255);
            $table->timestamp('window_start')->comment('Start of rate limit window');
            $table->unsignedInteger('request_count')->default(0);
            $table->unsignedInteger('limit_per_minute')->default(10);
            
            // Timestamp
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();
            
            // Constraints
            $table->unique(['domain', 'window_start']);
            $table->index('domain');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rate_limits');
    }
};

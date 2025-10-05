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
        Schema::create('products', function (Blueprint $table) {
            $table->id();

            // Product Information
            $table->string('title', 500);
            $table->decimal('price', 10, 2)->nullable()->comment('Nullable if price not found');
            $table->string('currency', 3)->default('EGP');
            $table->string('image_url', 2048)->nullable();
            $table->string('source_url', 2048);
            $table->string('domain', 255)->comment('Extracted from source_url');

            // Deduplication
            $table->string('canonical_url', 2048)->nullable()->comment('Normalized URL');
            $table->string('content_hash', 64)->nullable()->comment('Hash of title+price+domain');

            // Metadata
            $table->timestamp('scraped_at')->useCurrent();
            $table->timestamp('last_updated_at')->useCurrent()->useCurrentOnUpdate();
            $table->unsignedInteger('scrape_count')->default(1)->comment('How many times scraped');

            // Data Quality
            $table->boolean('is_valid')->default(true);
            $table->unsignedTinyInteger('quality_score')->default(100)->comment('0-100 score');
            $table->json('validation_errors')->nullable()->comment('Array of validation issues');

            // Timestamps
            $table->timestamps();

            // Constraints & Indexes
            // Note: canonical_url is too long for unique index, using content_hash instead
            $table->unique('content_hash');
            $table->index('domain');
            $table->index('scraped_at');
            $table->index('quality_score');
            $table->index('is_valid');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};

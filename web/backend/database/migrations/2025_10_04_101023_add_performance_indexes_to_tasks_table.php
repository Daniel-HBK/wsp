<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Add performance indexes to optimize common queries:
     * - status + created_at (for filtering and sorting active tasks)
     * - trace_id (for trace lookups)
     * - request_id (for request lookups)
     * - type (for filtering by task type)
     * - created_at (for date range queries)
     */
    public function up(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            // Composite index for common query pattern: WHERE status = ? ORDER BY created_at DESC
            $table->index(['status', 'created_at'], 'idx_tasks_status_created_at');
            
            // Individual indexes for lookup queries
            $table->index('trace_id', 'idx_tasks_trace_id');
            $table->index('request_id', 'idx_tasks_request_id');
            $table->index('type', 'idx_tasks_type');
            
            // Index for date range filtering
            $table->index('created_at', 'idx_tasks_created_at');
            
            // Index for finished tasks analytics
            $table->index('finished_at', 'idx_tasks_finished_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            // Drop indexes in reverse order
            $table->dropIndex('idx_tasks_finished_at');
            $table->dropIndex('idx_tasks_created_at');
            $table->dropIndex('idx_tasks_type');
            $table->dropIndex('idx_tasks_request_id');
            $table->dropIndex('idx_tasks_trace_id');
            $table->dropIndex('idx_tasks_status_created_at');
        });
    }
};

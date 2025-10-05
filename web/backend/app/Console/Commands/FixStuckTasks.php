<?php

namespace App\Console\Commands;

use App\Models\Task;
use Illuminate\Console\Command;

class FixStuckTasks extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'scraping:fix-stuck-tasks
                            {--dry-run : Display tasks that would be fixed without making changes}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Fix tasks stuck in running status by checking their progress and completing them if all items are processed';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $isDryRun = $this->option('dry-run');

        // Find tasks stuck in running/pending status for more than 1 hour
        $stuckTasks = Task::whereIn('status', ['running', 'pending'])
            ->where('created_at', '<', now()->subHour())
            ->get();

        if ($stuckTasks->isEmpty()) {
            $this->info('No stuck tasks found.');
            return 0;
        }

        $this->info("Found {$stuckTasks->count()} potentially stuck tasks.");

        $fixedCount = 0;

        foreach ($stuckTasks as $task) {
            $total = $task->total_items;
            $completed = $task->succeeded + $task->failed + $task->skipped;
            $pending = $task->items()->where('status', 'pending')->count();
            $processing = $task->items()->where('status', 'processing')->count();

            $this->line("\nTask #{$task->id}:");
            $this->line("  Status: {$task->status}");
            $this->line("  Total: {$total}");
            $this->line("  Succeeded: {$task->succeeded}");
            $this->line("  Failed: {$task->failed}");
            $this->line("  Skipped: {$task->skipped}");
            $this->line("  Pending: {$pending}");
            $this->line("  Processing: {$processing}");
            $this->line("  Created: {$task->created_at->diffForHumans()}");

            // Check if all items are actually completed
            if ($completed >= $total && $task->status === 'running') {
                $this->warn("  → Task should be marked as completed!");

                if (!$isDryRun) {
                    $task->update([
                        'status' => 'completed',
                        'finished_at' => now(),
                        'result_summary' => [
                            'total' => $total,
                            'succeeded' => $task->succeeded,
                            'failed' => $task->failed,
                            'skipped' => $task->skipped,
                            'success_rate' => $total > 0 ? round(($task->succeeded / $total) * 100, 2) : 0,
                        ],
                    ]);
                    $this->info("  ✓ Task marked as completed");
                    $fixedCount++;
                }
            }

            // Check for items stuck in processing
            if ($processing > 0 && $task->updated_at < now()->subMinutes(10)) {
                $this->warn("  → Has items stuck in processing for >10 minutes");

                if (!$isDryRun) {
                    // Mark stuck processing items as failed
                    $task->items()
                        ->where('status', 'processing')
                        ->where('updated_at', '<', now()->subMinutes(10))
                        ->update([
                            'status' => 'failed',
                            'error_message' => 'Job stuck in processing state',
                            'error_type' => 'timeout',
                        ]);

                    // Recalculate progress
                    $task->recalculateProgress();

                    $this->info("  ✓ Marked stuck items as failed and recalculated progress");
                    $fixedCount++;
                }
            }
        }

        if ($isDryRun) {
            $this->info("\n[DRY RUN] No changes were made. Run without --dry-run to fix tasks.");
        } else {
            $this->info("\nFixed {$fixedCount} tasks.");
        }

        return 0;
    }
}

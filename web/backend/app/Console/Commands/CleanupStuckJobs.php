<?php

namespace App\Console\Commands;

use App\Models\Task;
use App\Models\TaskItem;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class CleanupStuckJobs extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'scrape:cleanup-stuck
                            {--timeout=300 : Timeout in seconds for processing items}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Clean up stuck processing items';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $timeout = $this->option('timeout');
        $cutoffTime = now()->subSeconds($timeout);

        // Find items stuck in processing
        $stuckItems = TaskItem::where('status', 'processing')
            ->where('updated_at', '<', $cutoffTime)
            ->get();

        if ($stuckItems->isEmpty()) {
            $this->info('No stuck items found');
            return self::SUCCESS;
        }

        $this->info("Found {$stuckItems->count()} stuck items");

        foreach ($stuckItems as $item) {
            $task = $item->task;
            
            // If task is cancelled, mark as skipped
            if ($task->status === 'cancelled') {
                $item->update(['status' => 'skipped']);
                $task->increment('skipped');
                $this->line("  Item #{$item->id} marked as skipped (task cancelled)");
            } else {
                // Otherwise mark as failed
                $item->update([
                    'status' => 'failed',
                    'error_message' => 'Job timed out or worker crashed',
                    'error_type' => 'timeout',
                ]);
                $task->increment('failed');
                $this->line("  Item #{$item->id} marked as failed (timeout)");
            }
        }

        $this->info('✓ Cleanup complete');
        return self::SUCCESS;
    }
}

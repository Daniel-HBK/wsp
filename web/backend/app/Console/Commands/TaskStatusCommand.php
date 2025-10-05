<?php

namespace App\Console\Commands;

use App\Models\Task;
use Illuminate\Console\Command;

class TaskStatusCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'scrape:status 
                            {task : The task ID to check}
                            {--watch : Watch task progress in real-time}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Check the status of a scraping task';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $taskId = $this->argument('task');
        
        $task = Task::find($taskId);
        
        if (!$task) {
            $this->error("Task #{$taskId} not found");
            return self::FAILURE;
        }

        if ($this->option('watch')) {
            return $this->watchTask($task);
        }

        $this->displayTaskStatus($task);
        
        return self::SUCCESS;
    }

    /**
     * Display task status
     */
    private function displayTaskStatus(Task $task): void
    {
        $this->info("Task #{$task->id} - {$task->type}");
        $this->newLine();
        
        // Status
        $statusColor = match ($task->status) {
            'completed' => 'green',
            'running' => 'yellow',
            'failed' => 'red',
            default => 'white',
        };
        
        $this->line("  Status: <fg={$statusColor}>{$task->status}</>");
        $this->line("  Progress: {$task->progress_percent}%");
        $this->newLine();
        
        // Progress breakdown
        $this->table(
            ['Metric', 'Count'],
            [
                ['Total URLs', $task->total_items],
                ['Succeeded', $task->succeeded],
                ['Failed', $task->failed],
                ['Skipped', $task->skipped],
                ['Pending', $task->pending_count],
            ]
        );
        
        // Timing
        if ($task->started_at) {
            $this->newLine();
            $this->line("  Started: {$task->started_at->format('Y-m-d H:i:s')}");
            
            if ($task->finished_at) {
                $this->line("  Finished: {$task->finished_at->format('Y-m-d H:i:s')}");
                $this->line("  Duration: " . $this->formatDuration($task->started_at, $task->finished_at));
            } elseif ($task->status === 'running') {
                $this->line("  Running for: " . $this->formatDuration($task->started_at, now()));
            }
        }
        
        // Errors
        if ($task->failed > 0) {
            $this->newLine();
            $this->warn("Failed items:");
            
            $failedItems = $task->items()
                ->where('status', 'failed')
                ->limit(5)
                ->get();
            
            foreach ($failedItems as $item) {
                $this->line("  • {$item->item_ref}");
                $this->line("    Error: {$item->error_type} - {$item->error_message}");
            }
            
            if ($task->failed > 5) {
                $this->line("  ... and " . ($task->failed - 5) . " more");
            }
        }
        
        // Actions
        if ($task->status === 'running') {
            $this->newLine();
            $this->info("💡 Use --watch to monitor progress in real-time");
        } elseif ($task->failed > 0 && $task->canRetry()) {
            $this->newLine();
            $this->info("💡 Retry failed items with: php artisan scrape:retry {$task->id}");
        }
    }

    /**
     * Watch task progress in real-time
     */
    private function watchTask(Task $task): int
    {
        $this->info("Watching task #{$task->id}...");
        $this->line("Press Ctrl+C to stop watching");
        $this->newLine();
        
        $progressBar = $this->output->createProgressBar($task->total_items);
        $progressBar->setFormat(' %current%/%max% [%bar%] %percent:3s%% - %message%');
        
        $lastCompleted = 0;
        
        while (true) {
            $task->refresh();
            
            $completed = $task->succeeded + $task->failed + $task->skipped;
            $progressBar->setProgress($completed);
            
            $message = "Succeeded: {$task->succeeded} | Failed: {$task->failed}";
            $progressBar->setMessage($message);
            
            if ($task->isCompleted()) {
                $progressBar->finish();
                $this->newLine(2);
                
                if ($task->status === 'completed') {
                    $this->info("✓ Task completed!");
                } else {
                    $this->error("✗ Task {$task->status}");
                }
                
                $this->displayTaskStatus($task);
                
                return self::SUCCESS;
            }
            
            sleep(2);
        }
    }

    /**
     * Format duration between two timestamps
     */
    private function formatDuration($start, $end): string
    {
        $seconds = $end->diffInSeconds($start);
        
        if ($seconds < 60) {
            return "{$seconds}s";
        }
        
        $minutes = floor($seconds / 60);
        $remainingSeconds = $seconds % 60;
        
        if ($minutes < 60) {
            return "{$minutes}m {$remainingSeconds}s";
        }
        
        $hours = floor($minutes / 60);
        $remainingMinutes = $minutes % 60;
        
        return "{$hours}h {$remainingMinutes}m";
    }
}

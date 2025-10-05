<?php

namespace App\Jobs\Middleware;

use App\Models\Task;
use Illuminate\Support\Facades\Log;

class SkipIfTaskCancelled
{
    /**
     * Process the queued job.
     *
     * @param  mixed  $job
     * @param  callable  $next
     * @return mixed
     */
    public function handle($job, $next)
    {
        // Get the task from the job's taskItem
        $taskItem = $job->taskItem;
        $taskItem->refresh();
        
        // Check if task was cancelled
        if ($taskItem->task->status === 'cancelled') {
            Log::info('Job skipped - task cancelled', [
                'task_id' => $taskItem->task_id,
                'item_id' => $taskItem->id,
                'item_status' => $taskItem->status,
            ]);
            
            // Mark as skipped if not already and update task counter
            if ($taskItem->status !== 'skipped') {
                $taskItem->update(['status' => 'skipped']);
                
                // Update task skipped counter
                $taskItem->task->increment('skipped');
                
                // Update progress
                $this->updateTaskProgress($taskItem->task);
            }
            
            // Delete the job without processing
            $job->delete();
            return;
        }
        
        // Continue with the job
        return $next($job);
    }
    
    /**
     * Update task progress
     */
    private function updateTaskProgress($task): void
    {
        $total = $task->total_items;
        $completed = $task->succeeded + $task->failed + $task->skipped;
        $progress = $total > 0 ? ($completed / $total) * 100 : 0;
        
        $task->update(['progress_percent' => round($progress, 2)]);
    }
}

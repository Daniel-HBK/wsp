<?php

namespace App\Console\Commands;

use App\Models\{Task, TaskItem, ScrapingLog};
use App\Services\Scraping\RateLimitService;
use Illuminate\Console\Command;

class CleanupCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'scrape:cleanup 
                            {--tasks : Clean up old completed tasks}
                            {--logs : Clean up old logs}
                            {--html : Clean up expired raw HTML}
                            {--rate-limits : Clean up old rate limit records}
                            {--all : Clean up everything}
                            {--dry-run : Show what would be deleted without deleting}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Clean up old scraping data based on retention policies';

    /**
     * Execute the console command.
     */
    public function handle(RateLimitService $rateLimitService): int
    {
        $dryRun = $this->option('dry-run');
        $cleanAll = $this->option('all');
        
        if ($dryRun) {
            $this->warn('🔍 DRY RUN MODE - No data will be deleted');
            $this->newLine();
        }

        $totalDeleted = 0;

        // Clean up completed tasks
        if ($this->option('tasks') || $cleanAll) {
            $deleted = $this->cleanupTasks($dryRun);
            $totalDeleted += $deleted;
        }

        // Clean up old logs
        if ($this->option('logs') || $cleanAll) {
            $deleted = $this->cleanupLogs($dryRun);
            $totalDeleted += $deleted;
        }

        // Clean up expired raw HTML
        if ($this->option('html') || $cleanAll) {
            $deleted = $this->cleanupRawHtml($dryRun);
            $totalDeleted += $deleted;
        }

        // Clean up old rate limits
        if ($this->option('rate-limits') || $cleanAll) {
            $deleted = $this->cleanupRateLimits($rateLimitService, $dryRun);
            $totalDeleted += $deleted;
        }

        // If no specific option selected, show help
        if (!$cleanAll && !$this->option('tasks') && !$this->option('logs') 
            && !$this->option('html') && !$this->option('rate-limits')) {
            $this->info('Please specify what to clean up:');
            $this->line('  --tasks         Clean up old completed tasks');
            $this->line('  --logs          Clean up old logs');
            $this->line('  --html          Clean up expired raw HTML');
            $this->line('  --rate-limits   Clean up old rate limit records');
            $this->line('  --all           Clean up everything');
            $this->line('  --dry-run       Preview without deleting');
            return self::SUCCESS;
        }

        $this->newLine();
        
        if ($dryRun) {
            $this->info("Would have deleted {$totalDeleted} records");
        } else {
            $this->info("✓ Cleanup complete! Deleted {$totalDeleted} records");
        }

        return self::SUCCESS;
    }

    /**
     * Clean up old completed tasks
     */
    private function cleanupTasks(bool $dryRun): int
    {
        $retentionDays = config('scraping.retention.completed_tasks_days', 180);
        
        $query = Task::where('status', 'completed')
            ->where('created_at', '<', now()->subDays($retentionDays));

        $count = $query->count();

        if ($count > 0) {
            $this->line("📦 Tasks older than {$retentionDays} days: {$count}");
            
            if (!$dryRun) {
                $query->delete();
                $this->info("  ✓ Deleted {$count} old tasks");
            }
        }

        return $count;
    }

    /**
     * Clean up old logs
     */
    private function cleanupLogs(bool $dryRun): int
    {
        $retentionDays = config('scraping.retention.logs_days', 30);
        
        $query = ScrapingLog::where('created_at', '<', now()->subDays($retentionDays));
        $count = $query->count();

        if ($count > 0) {
            $this->line("📝 Logs older than {$retentionDays} days: {$count}");
            
            if (!$dryRun) {
                $query->delete();
                $this->info("  ✓ Deleted {$count} old logs");
            }
        }

        return $count;
    }

    /**
     * Clean up expired raw HTML
     */
    private function cleanupRawHtml(bool $dryRun): int
    {
        $query = TaskItem::whereNotNull('raw_html_expires_at')
            ->where('raw_html_expires_at', '<', now());

        $count = $query->count();

        if ($count > 0) {
            $this->line("🗂️  Expired raw HTML records: {$count}");
            
            if (!$dryRun) {
                $query->update([
                    'raw_html' => null,
                    'raw_html_expires_at' => null,
                ]);
                $this->info("  ✓ Cleaned {$count} expired HTML records");
            }
        }

        return $count;
    }

    /**
     * Clean up old rate limit records
     */
    private function cleanupRateLimits(RateLimitService $rateLimitService, bool $dryRun): int
    {
        if ($dryRun) {
            // Estimate based on records older than 60 minutes
            $count = \App\Models\RateLimit::where('window_start', '<', now()->subMinutes(60))->count();
            
            if ($count > 0) {
                $this->line("⏱️  Rate limit records older than 60 minutes: {$count}");
            }
            
            return $count;
        }

        $deleted = $rateLimitService->cleanup(60);
        
        if ($deleted > 0) {
            $this->line("⏱️  Rate limit records older than 60 minutes: {$deleted}");
            $this->info("  ✓ Deleted {$deleted} old rate limit records");
        }

        return $deleted;
    }
}

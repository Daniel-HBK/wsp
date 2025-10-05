<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

/*
|--------------------------------------------------------------------------
| Console Routes
|--------------------------------------------------------------------------
|
| This file is where you may define all of your Closure based console
| commands. Each Closure is bound to a command instance allowing a
| simple approach to interacting with each command's IO methods.
|
*/

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

/*
|--------------------------------------------------------------------------
| Scheduled Tasks
|--------------------------------------------------------------------------
|
| Here you may define all of your scheduled tasks. The scheduler makes it
| easy to schedule recurring tasks without setting up cron jobs manually.
|
*/

// Clean up stuck jobs every 10 minutes
Schedule::command('scrape:cleanup-stuck')
    ->everyTenMinutes()
    ->withoutOverlapping()
    ->runInBackground();

// Fix stuck tasks every hour
Schedule::command('scraping:fix-stuck-tasks')
    ->hourly()
    ->withoutOverlapping()
    ->runInBackground();

// Clean up old data daily at 2 AM
Schedule::command('scrape:cleanup --all')
    ->dailyAt('02:00')
    ->withoutOverlapping()
    ->runInBackground();

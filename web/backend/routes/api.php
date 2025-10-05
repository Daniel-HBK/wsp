<?php

use App\Http\Controllers\Api\{
    ScrapingController,
    TaskController,
    ProductController,
    ConfigController,
    HealthController
};
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Health check endpoint
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'timestamp' => now()->toIso8601String(),
        'version' => '1.0.0',
    ]);
});

// API v1 routes
Route::prefix('v1')->group(function () {
    Route::get('/', [HealthController::class, 'allServices']);
    Route::get('/health', [HealthController::class, 'allServices']);
    // Health check endpoints
    Route::prefix('health')->group(function () {
        Route::get('/services', [HealthController::class, 'allServices'])
            ->name('api.health.services');

        Route::get('/golang-proxy', [HealthController::class, 'proxyService'])
            ->name('api.health.golang-proxy');

        Route::get('/redis', [HealthController::class, 'redis'])
            ->name('api.health.redis');

        Route::get('/database', [HealthController::class, 'database'])
            ->name('api.health.database');

        Route::get('/queue', [HealthController::class, 'queue'])
            ->name('api.health.queue');

        Route::get('/workers', [HealthController::class, 'workerStats'])
            ->name('api.health.workers');
    });

    // Configuration endpoints
    Route::prefix('config')->group(function () {
        Route::get('/app', [ConfigController::class, 'appInfo'])
            ->name('api.config.app');

        Route::get('/scraping', [ConfigController::class, 'scraping'])
            ->name('api.config.scraping');
    });

    // Scraping endpoints
    Route::post('/scrape', [ScrapingController::class, 'store'])
        ->name('api.scrape.store');

    // Task management endpoints
    Route::prefix('tasks')->group(function () {
        Route::get('/', [TaskController::class, 'index'])
            ->name('api.tasks.index');

        Route::get('/stats', [TaskController::class, 'overallStats'])
            ->name('api.tasks.overall-stats');

        Route::get('/{task}', [TaskController::class, 'show'])
            ->name('api.tasks.show');

        Route::get('/{task}/items', [TaskController::class, 'items'])
            ->name('api.tasks.items');

        Route::get('/{task}/stats', [TaskController::class, 'taskStats'])
            ->name('api.tasks.stats');

        Route::post('/{task}/retry', [TaskController::class, 'retry'])
            ->name('api.tasks.retry');

        Route::post('/{task}/cancel', [TaskController::class, 'cancel'])
            ->name('api.tasks.cancel');
    });

    // Product endpoints
    Route::prefix('products')->group(function () {
        Route::get('/', [ProductController::class, 'index'])
            ->name('api.products.index');

        Route::get('/stats', [ProductController::class, 'stats'])
            ->name('api.products.stats');

        Route::get('/domains', [ProductController::class, 'domains'])
            ->name('api.products.domains');

        Route::get('/domains/{domain}', [ProductController::class, 'byDomain'])
            ->name('api.products.by-domain');

        Route::get('/{product}', [ProductController::class, 'show'])
            ->name('api.products.show');
    });
});

// Optional: Add authentication middleware for production
// Route::middleware('auth:sanctum')->prefix('v1')->group(function () {
//     // Protected routes here
// });
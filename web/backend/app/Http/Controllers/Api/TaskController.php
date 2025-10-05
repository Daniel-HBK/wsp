<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\{TaskResource, TaskItemResource};
use App\Models\Task;
use App\Services\Scraping\ScrapingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class TaskController extends Controller
{
    /**
     * Create a new controller instance.
     */
    public function __construct(
        private ScrapingService $scrapingService
    ) {}

    /**
     * List tasks with filters
     * 
     * GET /api/v1/tasks
     *
     * @param Request $request
     * @return \Illuminate\Http\Resources\Json\AnonymousResourceCollection
     */
    public function index(Request $request)
    {
        // Generate cache key from query parameters
        // This ensures different filters/sorts get different cache entries
        $cacheKey = 'tasks:list:' . md5(json_encode($request->all()));
        $cacheTtl = 5; // Cache for 5 seconds to reduce database load

        $tasks = Cache::remember($cacheKey, $cacheTtl, function () use ($request) {
            $query = Task::query();

            // Search by ID, request_id, or trace_id
            if ($request->has('search')) {
                $query->search($request->input('search'));
            }

            // Filters
            if ($request->has('status')) {
                $query->where('status', $request->input('status'));
            }

            if ($request->has('type')) {
                $query->where('type', $request->input('type'));
            }

            if ($request->has('from_date')) {
                $query->where('created_at', '>=', $request->input('from_date'));
            }

            if ($request->has('to_date')) {
                $query->where('created_at', '<=', $request->input('to_date'));
            }

            // Legacy: Search by specific request_id or trace_id
            if ($request->has('request_id')) {
                $query->where('request_id', $request->input('request_id'));
            }

            if ($request->has('trace_id')) {
                $query->where('trace_id', $request->input('trace_id'));
            }

            // Sorting
            $sortBy = $request->input('sort_by', 'created_at');
            $sortOrder = $request->input('sort_order', 'desc');
            $query->orderBy($sortBy, $sortOrder);

            // Pagination
            $perPage = min($request->input('per_page', 25), 100); // Max 100 per page
            return $query->paginate($perPage);
        });

        return TaskResource::collection($tasks);
    }

    /**
     * Get single task with details
     * 
     * GET /api/v1/tasks/{id}
     *
     * @param Task $task
     * @return TaskResource
     */
    public function show(Task $task)
    {
        return new TaskResource($task->load('items'));
    }

    /**
     * Get task items
     * 
     * GET /api/v1/tasks/{id}/items
     *
     * @param Task $task
     * @param Request $request
     * @return \Illuminate\Http\Resources\Json\AnonymousResourceCollection
     */
    public function items(Task $task, Request $request)
    {
        $query = $task->items()->with('product');

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->input('status'));
        }

        // Filter by error type
        if ($request->has('error_type')) {
            $query->where('error_type', $request->input('error_type'));
        }

        // Search by URL
        if ($request->has('search')) {
            $search = $request->input('search');
            $query->where('item_ref', 'LIKE', "%{$search}%");
        }

        // Sorting
        $sortBy = $request->input('sort_by', 'created_at');
        $sortOrder = $request->input('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        $perPage = min($request->input('per_page', 50), 200);
        $items = $query->paginate($perPage);

        return TaskItemResource::collection($items);
    }

    /**
     * Retry failed items
     * 
     * POST /api/v1/tasks/{id}/retry
     *
     * @param Task $task
     * @return \Illuminate\Http\JsonResponse
     */
    public function retry(Task $task)
    {
        try {
            if (!$task->canRetry()) {
                return response()->json([
                    'error' => __('messages.cannot_retry_task'),
                    'message' => __('messages.cannot_retry_reason'),
                ], 400);
            }

            $retriedCount = $this->scrapingService->retryFailed($task);

            return response()->json([
                'message' => __('messages.task_retrying', ['count' => $retriedCount]),
                'retried_count' => $retriedCount,
                'task' => new TaskResource($task->fresh()),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => __('messages.retry_failed'),
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Cancel running task
     * 
     * POST /api/v1/tasks/{id}/cancel
     *
     * @param Task $task
     * @return \Illuminate\Http\JsonResponse
     */
    public function cancel(Task $task)
    {
        try {
            if (!in_array($task->status, ['pending', 'running'])) {
                return response()->json([
                    'error' => __('messages.cannot_cancel_task'),
                    'message' => __('messages.cannot_cancel_reason', ['status' => $task->status]),
                ], 400);
            }

            $this->scrapingService->cancel($task);

            return response()->json([
                'message' => __('messages.task_cancelled'),
                'task' => new TaskResource($task->fresh()),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => __('messages.cancellation_failed'),
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get overall tasks statistics
     * 
     * GET /api/v1/tasks/stats
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function overallStats()
    {
        // Cache stats for 30 seconds since they don't change frequently
        $stats = Cache::remember('tasks:stats:overall', 30, function () {
            return [
                'total' => Task::count(),

                'by_status' => Task::selectRaw('status, COUNT(*) as count')
                    ->groupBy('status')
                    ->pluck('count', 'status')
                    ->toArray(),

                'by_type' => Task::selectRaw('type, COUNT(*) as count')
                    ->groupBy('type')
                    ->pluck('count', 'type')
                    ->toArray(),

                'recent_activity' => [
                    'today' => Task::whereDate('created_at', today())->count(),
                    'this_week' => Task::where('created_at', '>=', now()->startOfWeek())->count(),
                    'this_month' => Task::where('created_at', '>=', now()->startOfMonth())->count(),
                ],

                'avg_completion_time' => Task::whereNotNull('finished_at')
                    ->selectRaw('AVG(TIMESTAMPDIFF(SECOND, created_at, finished_at)) as avg_seconds')
                    ->value('avg_seconds'),
            ];
        });

        return response()->json($stats);
    }

    /**
     * Get task statistics
     * 
     * GET /api/v1/tasks/{id}/stats
     *
     * @param Task $task
     * @return \Illuminate\Http\JsonResponse
     */
    public function taskStats(Task $task)
    {
        $stats = $this->scrapingService->getTaskStats($task);

        // Add additional statistics
        $stats['items_by_status'] = $task->items()
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        $stats['errors_by_type'] = $task->items()
            ->whereNotNull('error_type')
            ->selectRaw('error_type, COUNT(*) as count')
            ->groupBy('error_type')
            ->pluck('count', 'error_type');

        $stats['average_latency_ms'] = $task->items()
            ->whereNotNull('latency_ms')
            ->avg('latency_ms');

        return response()->json($stats);
    }
}

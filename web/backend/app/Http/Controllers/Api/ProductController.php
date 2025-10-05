<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class ProductController extends Controller
{
    /**
     * List products with filters
     * 
     * GET /api/v1/products
     *
     * @param Request $request
     * @return \Illuminate\Http\Resources\Json\AnonymousResourceCollection
     */
    public function index(Request $request)
    {
        // Cache product list for 10 seconds (products change less frequently than tasks)
        $cacheKey = 'products:list:' . md5(json_encode($request->all()));
        $cacheTtl = 10;

        $products = Cache::remember($cacheKey, $cacheTtl, function () use ($request) {
            $query = Product::query();

            // Search by title
            if ($request->has('search')) {
                $query->search($request->input('search'));
            }

            // Filter by domain
            if ($request->has('domain')) {
                $query->domain($request->input('domain'));
            }

            // Filter by price range
            if ($request->has('min_price') || $request->has('max_price')) {
                $query->priceRange(
                    $request->input('min_price'),
                    $request->input('max_price')
                );
            }

            // Filter by date range
            if ($request->has('from_date')) {
                $query->where('scraped_at', '>=', $request->input('from_date'));
            }

            if ($request->has('to_date')) {
                $query->where('scraped_at', '<=', $request->input('to_date'));
            }

            // Filter by validity
            if ($request->has('is_valid')) {
                $isValid = filter_var($request->input('is_valid'), FILTER_VALIDATE_BOOLEAN);
                if ($isValid) {
                    $query->valid();
                } else {
                    $query->invalid();
                }
            }

            // Filter by quality score
            if ($request->has('min_quality')) {
                $query->minQuality($request->input('min_quality'));
            }

            // Filter by currency
            if ($request->has('currency')) {
                $query->where('currency', $request->input('currency'));
            }

            // Sorting
            $sortBy = $request->input('sort_by', 'scraped_at');
            $sortOrder = $request->input('sort_order', 'desc');

            if ($sortBy === 'quality') {
                $query->orderByQuality($sortOrder);
            } else {
                $query->orderBy($sortBy, $sortOrder);
            }

            // Pagination
            $perPage = min($request->input('per_page', 30), 100);
            return $query->paginate($perPage);
        });

        return ProductResource::collection($products);
    }

    /**
     * Get single product
     * 
     * GET /api/v1/products/{id}
     *
     * @param Product $product
     * @return ProductResource
     */
    public function show(Product $product)
    {
        return new ProductResource($product->load('taskItems'));
    }

    /**
     * Get product statistics
     * 
     * GET /api/v1/products/stats
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function stats()
    {
        // Cache stats for 30 seconds (aggregations are expensive)
        $stats = Cache::remember('products:stats:overall', 30, function () {
            return [
                'total_products' => Product::count(),
                'valid_products' => Product::valid()->count(),

                'by_domain' => Product::selectRaw('domain, COUNT(*) as count')
                    ->groupBy('domain')
                    ->orderByDesc('count')
                    ->limit(10)
                    ->get()
                    ->map(fn($item) => [
                        'domain' => $item->domain,
                        'count' => $item->count,
                    ]),

                'avg_quality_score' => round(Product::avg('quality_score'), 2),

                'quality_distribution' => [
                    'high' => Product::where('quality_score', '>=', 80)->count(),
                    'medium' => Product::whereBetween('quality_score', [60, 79])->count(),
                    'low' => Product::where('quality_score', '<', 60)->count(),
                ],

                'by_currency' => Product::selectRaw('currency, COUNT(*) as count')
                    ->groupBy('currency')
                    ->orderByDesc('count')
                    ->get()
                    ->map(fn($item) => [
                        'currency' => $item->currency,
                        'count' => $item->count,
                    ]),

                'recent_activity' => [
                    'today' => Product::whereDate('scraped_at', today())->count(),
                    'this_week' => Product::where('scraped_at', '>=', now()->startOfWeek())->count(),
                    'this_month' => Product::where('scraped_at', '>=', now()->startOfMonth())->count(),
                ],
            ];
        });

        return response()->json($stats);
    }

    /**
     * Get products by domain
     * 
     * GET /api/v1/products/domains/{domain}
     *
     * @param string $domain
     * @param Request $request
     * @return \Illuminate\Http\Resources\Json\AnonymousResourceCollection
     */
    public function byDomain(string $domain, Request $request)
    {
        $query = Product::domain($domain);

        // Apply additional filters
        if ($request->has('min_quality')) {
            $query->minQuality($request->input('min_quality'));
        }

        if ($request->has('is_valid')) {
            $isValid = filter_var($request->input('is_valid'), FILTER_VALIDATE_BOOLEAN);
            if ($isValid) {
                $query->valid();
            } else {
                $query->invalid();
            }
        }

        $perPage = min($request->input('per_page', 30), 100);
        $products = $query->recent()->paginate($perPage);

        return ProductResource::collection($products);
    }

    /**
     * Get domain list
     * 
     * GET /api/v1/products/domains
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function domains()
    {
        // Cache domain list for 60 seconds (rarely changes)
        $domains = Cache::remember('products:domains:list', 60, function () {
            return Product::selectRaw('domain, COUNT(*) as count, AVG(quality_score) as avg_quality')
                ->groupBy('domain')
                ->orderByDesc('count')
                ->get()
                ->map(fn($item) => [
                    'domain' => $item->domain,
                    'count' => $item->count,
                    'avg_quality' => round($item->avg_quality, 2),
                ]);
        });

        return response()->json($domains);
    }
}

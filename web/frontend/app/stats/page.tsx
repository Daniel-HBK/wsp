'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { Alert } from '@/components/ui/Alert';
import { TaskList } from '@/components/features';
import { useTranslations } from '@/hooks/useTranslations';
import { api } from '@/lib/api';
import { 
  BarChart3, 
  Package, 
  ListChecks, 
  TrendingUp, 
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';

interface ProductStats {
  total_products: number;
  valid_products: number;
  avg_quality_score: number;
  quality_distribution: {
    high: number;
    medium: number;
    low: number;
  };
  recent_activity: {
    today: number;
    this_week: number;
    this_month: number;
  };
  by_domain: Array<{ domain: string; count: number }>;
  by_currency: Array<{ currency: string; count: number }>;
}

interface TasksOverview {
  total: number;
  by_status: Record<string, number>;
  by_type: Record<string, number>;
  recent_activity: {
    today: number;
    this_week: number;
    this_month: number;
  };
  avg_completion_time: number | null;
}

export default function StatsPage() {
  const { t } = useTranslations();
  const [productStats, setProductStats] = useState<ProductStats | null>(null);
  const [tasksOverview, setTasksOverview] = useState<TasksOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats(true);
    
    // Auto-refresh every 5 seconds if there are active tasks
    const interval = setInterval(() => {
      if (tasksOverview?.by_status?.running || tasksOverview?.by_status?.pending) {
        loadStats(false); // Background refresh without loading spinner
      }
    }, 5000);
    
    return () => clearInterval(interval);
  }, [tasksOverview?.by_status?.running, tasksOverview?.by_status?.pending]);

  async function loadStats(isInitialLoad = true) {
    try {
      if (isInitialLoad) {
        setLoading(true);
      }
      setError(null);

      // Load product stats and tasks stats in parallel
      const [prodStats, tasksStats] = await Promise.all([
        api.getProductStats(),
        api.getTasksStats(),
      ]);

      setProductStats(prodStats);
      setTasksOverview(tasksStats);

    } catch (err: any) {
      console.error('Failed to load stats:', err);
      setError(err.message || t('stats.loadError'));
    } finally {
      if (isInitialLoad) {
        setLoading(false);
      }
    }
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert variant="error" description={error} />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold">{t('stats.title')}</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {t('stats.subtitle')}
        </p>
      </div>

      {/* All Stats - Single Row */}
      <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium">{t('stats.totalTasks')}</CardTitle>
              <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
            </CardHeader>
            <CardContent className="pt-2">
              {loading ? (
                <Skeleton className="h-7 w-16" />
              ) : (
                <div className="text-xl font-bold">{tasksOverview?.total || 0}</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium">{t('stats.completed')}</CardTitle>
              <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
            </CardHeader>
            <CardContent className="pt-2">
              {loading ? (
                <Skeleton className="h-7 w-16" />
              ) : (
                <div className="text-xl font-bold">
                  {tasksOverview?.by_status?.completed || 0}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium">{t('stats.running')}</CardTitle>
              <Clock className="h-3.5 w-3.5 text-blue-600" />
            </CardHeader>
            <CardContent className="pt-2">
              {loading ? (
                <Skeleton className="h-7 w-16" />
              ) : (
                <div className="text-xl font-bold">
                  {tasksOverview?.by_status?.running || 0}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium">{t('stats.failed')}</CardTitle>
              <XCircle className="h-3.5 w-3.5 text-red-600" />
            </CardHeader>
            <CardContent className="pt-2">
              {loading ? (
                <Skeleton className="h-7 w-16" />
              ) : (
                <div className="text-xl font-bold">
                  {tasksOverview?.by_status?.failed || 0}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Products Stats */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium">{t('stats.totalProducts')}</CardTitle>
              <Package className="h-3.5 w-3.5 text-muted-foreground" />
            </CardHeader>
            <CardContent className="pt-2">
              {loading ? (
                <Skeleton className="h-7 w-16" />
              ) : (
                <div className="text-xl font-bold">{productStats?.total_products || 0}</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium">{t('stats.validProducts')}</CardTitle>
              <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
            </CardHeader>
            <CardContent className="pt-2">
              {loading ? (
                <Skeleton className="h-7 w-16" />
              ) : (
                <div className="text-xl font-bold">{productStats?.valid_products || 0}</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium">{t('stats.avgQuality')}</CardTitle>
              <TrendingUp className="h-3.5 w-3.5 text-blue-600" />
            </CardHeader>
            <CardContent className="pt-2">
              {loading ? (
                <Skeleton className="h-7 w-16" />
              ) : (
                <div className="text-xl font-bold">
                  {productStats?.avg_quality_score != null ? productStats.avg_quality_score.toFixed(1) : '0'}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      {/* Two Column Layout - Distributions & Top Domains */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">{t('stats.qualityDistribution')}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {loading ? (
              <div className="space-y-2">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-medium">{t('stats.qualityHigh')}</span>
                  <span className="text-muted-foreground">{productStats?.quality_distribution?.high || 0}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-medium">{t('stats.qualityMedium')}</span>
                  <span className="text-muted-foreground">{productStats?.quality_distribution?.medium || 0}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-medium">{t('stats.qualityLow')}</span>
                  <span className="text-muted-foreground">{productStats?.quality_distribution?.low || 0}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">{t('stats.recentActivity')}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {loading ? (
              <div className="space-y-2">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-medium">{t('stats.today')}</span>
                  <span className="text-muted-foreground">{productStats?.recent_activity?.today || 0} {t('stats.products')}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-medium">{t('stats.thisWeek')}</span>
                  <span className="text-muted-foreground">{productStats?.recent_activity?.this_week || 0} {t('stats.products')}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-medium">{t('stats.thisMonth')}</span>
                  <span className="text-muted-foreground">{productStats?.recent_activity?.this_month || 0} {t('stats.products')}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Domains - Compact */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">{t('stats.topDomains')}</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {loading ? (
            <div className="space-y-1">
              {[1, 2, 3, 4, 5].map(i => (
                <Skeleton key={i} className="h-6 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-1">
              {productStats?.by_domain?.slice(0, 10).map((item, index) => (
                <div key={index} className="flex justify-between items-center py-1 border-b last:border-0 text-xs">
                  <span className="font-medium">{item.domain}</span>
                  <span className="text-muted-foreground">{item.count}</span>
                </div>
              ))}
              {(!productStats?.by_domain || productStats.by_domain.length === 0) && (
                <p className="text-muted-foreground text-center py-3 text-xs">{t('stats.noData')}</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Tasks */}
      <div>
        <h2 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          {t('stats.recentTasks')}
        </h2>
        <TaskList limit={10} showPagination={false} />
      </div>
    </div>
  );
}

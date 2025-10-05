'use client';

import React from 'react';
import { useTask, useTaskItems, useRetryTask, useCancelTask } from '@/hooks';
import { useTranslations } from '@/hooks/useTranslations';
import { TaskProgress } from '@/components/features';
import { Button, Card, CardHeader, CardTitle, CardContent, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Badge, Spinner, Alert } from '@/components/ui';
import { ArrowLeft, RotateCcw, XCircle, Copy, ImageIcon } from 'lucide-react';
import Link from 'next/link';
import { getStatusColor } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function TaskDetailPage({ params }: { params: { id: string } }) {
  const taskId = params.id;
  const { t } = useTranslations();
  const { data: task, isLoading, error, refetch: refetchTask } = useTask(taskId, { 
    refetchInterval: 5000 // Poll every 5 seconds
  });
  const { data: itemsData, refetch: refetchItems } = useTaskItems(taskId, { per_page: 50 });
  const retryTask = useRetryTask();
  const cancelTask = useCancelTask();
  
  // Track previous status for completion detection
  const prevStatusRef = React.useRef<string>();
  
  // Show toast when task status changes to completed/failed and refresh items
  React.useEffect(() => {
    if (prevStatusRef.current && task?.status !== prevStatusRef.current) {
      if (task?.status === 'completed') {
        toast.success(
          t('tasks.messages.completedSuccess' as any)
            .replace('{id}', taskId)
            .replace('{succeeded}', String(task.progress.succeeded))
            .replace('{total}', String(task.progress.total))
        );
        // Final refresh of task and items
        refetchTask();
        refetchItems();
      } else if (task?.status === 'failed') {
        toast.error(
          t('tasks.messages.taskFailed' as any)
            .replace('{id}', taskId)
            .replace('{failed}', String(task.progress.failed))
        );
        // Final refresh of task and items
        refetchTask();
        refetchItems();
      } else if (task?.status === 'cancelled') {
        toast.error(t('tasks.messages.taskCancelled' as any).replace('{id}', taskId));
        // Final refresh of task and items
        refetchTask();
        refetchItems();
      }
    }
    prevStatusRef.current = task?.status;
  }, [task?.status, taskId, task?.progress, refetchTask, refetchItems, t]);
  
  // Auto-refresh items when task is running
  React.useEffect(() => {
    if (task?.status === 'running' || task?.status === 'pending') {
      const interval = setInterval(() => {
        refetchItems();
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [task?.status, refetchItems]);

  const handleRetry = async () => {
    if (!confirm(t('tasks.messages.retryConfirm' as any))) return;
    
    try {
      await retryTask.mutateAsync(taskId);
      // Refresh task and items (toasts handled by hook)
      refetchTask();
      refetchItems();
    } catch (error: any) {
      console.error('Retry error:', error);
      // Error toast handled by hook
    }
  };

  const handleCancel = async () => {
    if (!confirm(t('tasks.messages.cancelConfirm' as any))) return;
    
    try {
      await cancelTask.mutateAsync(taskId);
      // Refresh task and items (toasts handled by hook)
      refetchTask();
      refetchItems();
    } catch (error: any) {
      console.error('Cancel error:', error);
      // Error toast handled by hook
    }
  };

  const handleCopyAllUrls = async () => {
    if (items.length === 0) {
      toast.error(t('tasks.messages.noUrlsToCopy' as any));
      return;
    }

    try {
      const urls = items.map(item => item.url).join('\n');
      await navigator.clipboard.writeText(urls);
      toast.success(t('tasks.messages.urlsCopied' as any).replace('{count}', String(items.length)).replace('{plural}', items.length > 1 ? 's' : ''));
    } catch (error) {
      toast.error(t('tasks.messages.copyFailed' as any));
      console.error('Copy error:', error);
    }
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t('tasks.messages.urlCopied' as any));
    } catch (error) {
      toast.error(t('tasks.messages.copyFailed' as any));
      console.error('Copy error:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" text={t('tasks.messages.loadingTask' as any)} />
      </div>
    );
  }

  if (error || !task) {
    return (
      <Alert variant="error" title={t('common.error')} description={t('tasks.messages.failedToLoad' as any)} />
    );
  }

  const items = itemsData?.data || [];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <Link href="/tasks" draggable={false}>
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4 rtl:rotate-180" />}>
            {t('tasks.backToTasks')}
          </Button>
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">{t('tasks.taskNumber')} #{task.id}</h1>
            <p className="text-muted-foreground mt-2">
              {task.type === 'single_url' ? t('tasks.type.single_url') : task.type === 'bulk_scrape' ? t('tasks.type.bulk_scrape') : t('tasks.type.file_upload')} • {task.progress.total} {t('tasks.urls')}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {task.status === 'running' && (
              <Button
                variant="destructive"
                size="sm"
                leftIcon={<XCircle className="h-4 w-4" />}
                onClick={handleCancel}
                isLoading={cancelTask.isPending}
              >
                {t('tasks.cancel')}
              </Button>
            )}
            {task.progress.failed > 0 && task.status !== 'running' && (
              <Button
                variant="outline"
                size="sm"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={handleRetry}
                isLoading={retryTask.isPending}
              >
                {t('tasks.retryFailed')}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Task Progress */}
      <TaskProgress taskId={taskId} />

      {/* Task Items */}
      {items.length > 0 && (
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle>{t('tasks.taskItems')}</CardTitle>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Copy className="h-3.5 w-3.5" />}
                onClick={handleCopyAllUrls}
              >
                {t('tasks.copyAllUrls')}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">{t('tasks.table.image')}</TableHead>
                    <TableHead>{t('tasks.table.product')}</TableHead>
                    <TableHead className="w-24">{t('tasks.table.status')}</TableHead>
                    <TableHead className="w-20">{t('tasks.table.id')}</TableHead>
                    <TableHead className="w-20">{t('tasks.table.attempts')}</TableHead>
                    <TableHead className="w-20">{t('tasks.table.http')}</TableHead>
                    <TableHead className="w-24">{t('tasks.table.latency')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center justify-center w-12 h-12 bg-muted rounded border border-border">
                          {item.product?.image_url ? (
                            <img
                              src={item.product.image_url}
                              alt={item.product.title || 'Product'}
                              className="w-11 h-11 object-contain p-1"
                              loading="lazy"
                              draggable={false}
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                const icon = e.currentTarget.parentElement?.querySelector('.fallback-icon');
                                if (icon) icon.classList.remove('hidden');
                              }}
                            />
                          ) : null}
                          <ImageIcon className={`h-5 w-5 text-muted-foreground fallback-icon ${item.product?.image_url ? 'hidden' : ''}`} />
                        </div>
                      </TableCell>
                      <TableCell className="max-w-lg">
                        <div className="space-y-1">
                          {/* Product Title */}
                          {item.product?.title ? (
                            <div className="font-medium text-sm truncate" title={item.product.title}>
                              {item.product.title}
                            </div>
                          ) : (
                            <div className="text-muted-foreground text-sm italic">{t('tasks.table.noProductData')}</div>
                          )}
                          
                          {/* URL with Copy Button */}
                          <div className="flex items-center gap-2">
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline text-xs font-mono truncate flex-1"
                              title={item.url}
                              draggable={false}
                            >
                              {item.url}
                            </a>
                            <button
                              onClick={() => handleCopyUrl(item.url)}
                              className="p-1 hover:bg-accent rounded transition-colors flex-shrink-0"
                              title={t('tasks.table.copyUrl')}
                            >
                              <Copy className="h-3 w-3 text-muted-foreground" />
                            </button>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(item.status)} size="sm">
                          {t(`tasks.status.${item.status}`)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {item.product_id ? (
                          <div className="flex flex-col gap-1">
                            <Link href={`/products/${item.product_id}`} draggable={false}>
                              <Badge variant="secondary" size="sm" className="cursor-pointer hover:bg-accent">
                                #{item.product_id}
                              </Badge>
                            </Link>
                            {item.product && item.product.scrape_count > 1 && (
                              <Badge variant="warning" size="sm" className="bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-400">
                                <Copy className="h-3 w-3 mr-1" />
                                {item.product.scrape_count}x
                              </Badge>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-xs">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">{item.attempts}</TableCell>
                      <TableCell className="text-center">{item.http_status || '-'}</TableCell>
                      <TableCell className="text-center">{item.latency_ms ? `${item.latency_ms}ms` : '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

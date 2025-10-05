'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useTasks, useCancelTask } from '@/hooks';
import { useTranslations } from '@/hooks/useTranslations';
import {
  Card,
  CardContent,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Badge,
  Button,
  Spinner,
  Progress,
} from '@/components/ui';
import { formatRelativeTime, formatPercent, getStatusColor } from '@/lib/utils';
import { ChevronRight, ChevronLeft, RefreshCw, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface TaskListProps {
  status?: string;
  limit?: number;
  showPagination?: boolean;
  search?: string;
  filters?: string[];
}

export function TaskList({ 
  status, 
  limit = 25, 
  showPagination = true,
  search,
  filters = [],
}: TaskListProps) {
  const { t, locale } = useTranslations();
  const [page, setPage] = useState(1);

  // Build query params based on filters
  const queryParams: any = {
    per_page: limit,
    page,
    sort_by: 'created_at',
    sort_order: 'desc' as const,
  };

  // Add search if provided
  if (search && search.trim()) {
    queryParams.search = search.trim();
  }

  // Map filter IDs to status parameter
  if (filters.length > 0) {
    queryParams.status = filters[0]; // Only one filter at a time
  } else if (status) {
    // Fallback to status prop for backward compatibility
    queryParams.status = status;
  }

  const { data, isLoading, error, refetch, isRefetching } = useTasks(queryParams, {
    enablePolling: true,
    pollInterval: 3000, // Poll every 3 seconds
  });
  const cancelTask = useCancelTask();
  
  // Track task statuses for completion detection
  const prevTasksRef = useRef<Map<number, string>>(new Map());

  // Show error toast when tasks fail to load
  useEffect(() => {
    if (error) {
      toast.error(t('tasks.messages.createError'));
    }
  }, [error, t]);
  
  // Detect task status changes and show completion toasts
  useEffect(() => {
    if (data?.data) {
      data.data.forEach((task) => {
        const prevStatus = prevTasksRef.current.get(task.id);
        if (prevStatus && prevStatus !== task.status) {
          if (task.status === 'completed') {
            toast.success(`Task #${task.id} completed! ${task.progress.succeeded}/${task.progress.total} items processed.`);
          } else if (task.status === 'failed') {
            toast.error(`Task #${task.id} failed! ${task.progress.failed} items failed.`);
          }
        }
        prevTasksRef.current.set(task.id, task.status);
      });
    }
  }, [data?.data]);

  const handleCancel = async (taskId: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!confirm('Cancel this task? This cannot be undone.')) return;
    
    try {
      await cancelTask.mutateAsync(taskId);
      // Toast handled by hook
      refetch();
    } catch (error: any) {
      console.error('Cancel error:', error);
      // Error toast handled by hook
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12">
          <Spinner size="lg" text={t('common.loading')} />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <p className="text-destructive mb-4">{t('tasks.messages.createError')}</p>
            <Button onClick={() => refetch()}>{t('common.retry')}</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const tasks = data?.data || [];
  const meta = data?.meta;

  return (
    <Card>
      <CardContent className="pt-5 pb-4">
        <div className="flex items-center justify-end mb-3">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw className={`h-4 w-4 ${isRefetching ? 'animate-spin' : ''}`} />}
            onClick={() => refetch()}
            disabled={isRefetching}
          >
            {t('common.refresh')}
          </Button>
        </div>
        {tasks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">{t('tasks.noTasks')}</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('common.id')}</TableHead>
                    <TableHead>{t('common.type')}</TableHead>
                    <TableHead>{t('common.status')}</TableHead>
                    <TableHead>{t('common.progress')}</TableHead>
                    <TableHead>{t('common.items')}</TableHead>
                    <TableHead>{t('common.created')}</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.map((task) => (
                    <TableRow key={task.id}>
                      <TableCell className="font-mono text-xs font-semibold">#{task.id}</TableCell>
                      <TableCell>
                        <span className="capitalize text-sm">
                          {task.type === 'single_url' ? t('tasks.type.single_url') : task.type === 'bulk_scrape' ? t('tasks.type.bulk_scrape') : t('tasks.type.file_upload')}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(task.status)} size="sm">
                          {t(`tasks.status.${task.status}`)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="w-24">
                          <div className="flex items-center gap-2 mb-1">
                            <Progress
                              value={task.progress.percent}
                              size="sm"
                              variant={
                                task.status === 'completed'
                                  ? 'success'
                                  : task.status === 'failed'
                                  ? 'error'
                                  : 'default'
                              }
                              className="flex-1"
                            />
                            <span className="text-xs font-medium w-10 text-right">
                              {formatPercent(task.progress.percent, 0)}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="text-green-600 dark:text-green-400 font-semibold">{task.progress.succeeded}</span>
                          <span className="text-red-600 dark:text-red-400 font-semibold">{task.progress.failed}</span>
                          <span className="text-muted-foreground">/{task.progress.total}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatRelativeTime(task.created_at, locale)}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2 items-center">
                          {task.status === 'running' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              leftIcon={<XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />}
                              onClick={(e) => handleCancel(task.id, e)}
                              disabled={cancelTask.isPending}
                              className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30"
                            >
                              {t('common.cancel')}
                            </Button>
                          )}
                          <Link href={`/tasks/${task.id}`} draggable={false}>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              rightIcon={locale === 'ar' ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                            >
                              {t('common.viewDetails')}
                            </Button>
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {showPagination && meta && meta.last_page > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-3">
                <p className="text-xs sm:text-sm text-muted-foreground text-center sm:text-left">
                  {t('common.showing')} {meta.from} {t('common.to')} {meta.to} {t('common.of')} {meta.total} {t('tasks.title').toLowerCase()}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                  >
                    {t('common.previous')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page + 1)}
                    disabled={page === meta.last_page}
                  >
                    {t('common.next')}
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

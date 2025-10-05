'use client';

import React from 'react';
import { useTaskProgress } from '@/hooks';
import { useTranslations } from '@/hooks/useTranslations';
import { Card, CardHeader, CardTitle, CardContent, Progress, Badge, Spinner } from '@/components/ui';
import { formatDuration, formatRelativeTime, formatPercent } from '@/lib/utils';
import { CheckCircle2, XCircle, Clock, PlayCircle, Copy, Plus } from 'lucide-react';

interface TaskProgressProps {
  taskId: number | string;
  pollInterval?: number;
}

export function TaskProgress({ taskId, pollInterval = 5000 }: TaskProgressProps) {
  const { locale, t } = useTranslations();
  const { data: task, isLoading, error } = useTaskProgress(taskId, { pollInterval });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12">
          <Spinner size="lg" text={t('tasks.messages.loadingTask' as any)} />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <p className="text-muted-foreground">{t('tasks.messages.failedToLoad' as any)}</p>
        </CardContent>
      </Card>
    );
  }

  if (!task) {
    return null;
  }

  const getStatusIcon = () => {
    switch (task.status) {
      case 'completed':
        return <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />;
      case 'running':
        return <PlayCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />;
      default:
        return <Clock className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusVariant = () => {
    switch (task.status) {
      case 'completed':
        return 'success';
      case 'failed':
        return 'error';
      case 'running':
        return 'info';
      default:
        return 'secondary';
    }
  };

  const getProgressVariant = () => {
    if (task.status === 'completed') return 'success';
    if (task.status === 'failed') return 'error';
    if (task.progress.failed > 0) return 'warning';
    return 'default';
  };

  return (
    <Card>
      <CardContent className="pt-6 pb-5">
        {/* Progress Bar + Status */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              {getStatusIcon()}
              <span className="text-sm font-medium">
                {task.progress.succeeded + task.progress.failed + task.progress.skipped} / {task.progress.total} {t('tasks.progress.items' as any)}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={getStatusVariant()} size="sm">{t(`tasks.status.${task.status}` as any)}</Badge>
              <span className="text-sm font-semibold">
                {formatPercent(task.progress.percent)}
              </span>
            </div>
          </div>
          <Progress
            value={task.progress.percent}
            max={100}
            variant={getProgressVariant()}
            size="md"
          />
        </div>

        {/* Compact Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 mb-4">
          <div className="bg-green-50 dark:bg-green-900/20 rounded px-3 py-2">
            <p className="text-xs text-muted-foreground">{t('tasks.progress.succeeded' as any)}</p>
            <p className="text-xl font-bold text-green-600 dark:text-green-400">{task.progress.succeeded}</p>
          </div>
          <div className="bg-red-50 dark:bg-red-900/20 rounded px-3 py-2">
            <p className="text-xs text-muted-foreground">{t('tasks.progress.failed' as any)}</p>
            <p className="text-xl font-bold text-red-600 dark:text-red-400">{task.progress.failed}</p>
          </div>
          <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded px-3 py-2">
            <p className="text-xs text-muted-foreground">{t('tasks.progress.skipped' as any)}</p>
            <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400">{task.progress.skipped}</p>
          </div>
          <div className="bg-muted rounded px-3 py-2">
            <p className="text-xs text-muted-foreground">{t('tasks.progress.pending' as any)}</p>
            <p className="text-xl font-bold text-foreground">{task.progress.pending}</p>
          </div>
          {task.progress.succeeded > 0 && (
            <>
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded px-3 py-2 border border-blue-200 dark:border-blue-800">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Plus className="h-3 w-3" /> {t('tasks.progress.new' as any)}
                </p>
                <p className="text-xl font-bold text-blue-600 dark:text-blue-400">{task.progress.new_products || 0}</p>
              </div>
              <div className="bg-orange-50 dark:bg-orange-900/20 rounded px-3 py-2 border border-orange-200 dark:border-orange-800">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Copy className="h-3 w-3" /> {t('tasks.progress.dupes' as any)}
                </p>
                <p className="text-xl font-bold text-orange-600 dark:text-orange-400">{task.progress.duplicates || 0}</p>
              </div>
            </>
          )}
        </div>

        {/* Inline Metadata - Single Line */}
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
          {task.started_at && (
            <span><strong className="text-foreground">{t('tasks.progress.started' as any)}:</strong> {formatRelativeTime(task.started_at, locale)}</span>
          )}
          {task.finished_at && (
            <span><strong className="text-foreground">{t('tasks.progress.finished' as any)}:</strong> {formatRelativeTime(task.finished_at, locale)}</span>
          )}
          {task.duration_seconds && (
            <span><strong className="text-foreground">{t('tasks.progress.duration' as any)}:</strong> {formatDuration(task.duration_seconds)}</span>
          )}
          {task.estimated_completion_at && task.status === 'running' && (
            <span><strong className="text-foreground">{t('tasks.progress.eta' as any)}:</strong> {formatRelativeTime(task.estimated_completion_at, locale)}</span>
          )}
          <span><strong className="text-foreground">{t('tasks.progress.type' as any)}:</strong> {t(`tasks.type.${task.type}` as any)}</span>
          <span className="font-mono"><strong className="text-foreground font-sans">{t('tasks.progress.id' as any)}:</strong> {task.request_id}</span>
        </div>

        {/* Error Message */}
        {task.error_message && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-5">
            <p className="text-sm font-medium text-red-800 dark:text-red-400 mb-2">{t('tasks.progress.error' as any)}</p>
            <p className="text-sm text-red-600 dark:text-red-400 leading-relaxed">{task.error_message}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

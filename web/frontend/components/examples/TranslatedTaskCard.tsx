'use client';

import { useTranslations } from '@/hooks/useTranslations';
import { Task } from '@/types';
import { Clock, CheckCircle, XCircle, Loader } from 'lucide-react';

interface TranslatedTaskCardProps {
  task: Task;
}

export function TranslatedTaskCard({ task }: TranslatedTaskCardProps) {
  const { t } = useTranslations();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'running':
        return <Loader className="h-5 w-5 text-blue-500 animate-spin" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-card">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {getStatusIcon(task.status)}
          <h3 className="font-semibold">{t(`tasks.status.${task.status}`)}</h3>
        </div>
        <span className="text-sm text-muted-foreground">
          {t(`tasks.type.${task.type}`)}
        </span>
      </div>

      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">{t('tasks.progress.total')}:</span>
            <span className="font-medium">{task.progress?.total || 0}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">{t('tasks.progress.succeeded')}:</span>
            <span className="font-medium text-green-600">{task.progress?.succeeded || 0}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">{t('tasks.progress.failed')}:</span>
            <span className="font-medium text-red-600">{task.progress?.failed || 0}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">{t('tasks.progress.pending')}:</span>
            <span className="font-medium text-yellow-600">{task.progress?.pending || 0}</span>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button className="px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90">
            {t('tasks.actions.view')}
          </button>
          {task.status === 'failed' && (
            <button className="px-3 py-1.5 text-sm border rounded-md hover:bg-accent">
              {t('tasks.actions.retry')}
            </button>
          )}
          {(task.status === 'pending' || task.status === 'running') && (
            <button className="px-3 py-1.5 text-sm border border-destructive text-destructive rounded-md hover:bg-destructive/10">
              {t('tasks.actions.cancel')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

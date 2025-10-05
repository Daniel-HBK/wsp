'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useTranslations } from '@/hooks/useTranslations';
import { Activity, Cpu, HardDrive, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';

interface WorkerStats {
  workers: Array<{
    id?: number;
    name?: string;
    status: string;
    cpu?: number | null;
    memory?: number | null;
    command?: string;
    processes?: number;
    balancing?: string;
  }>;
  queues: Array<{
    name: string;
    size: number;
    type: string;
  }>;
  jobs: {
    processed: number;
    failed: number;
    pending: number;
    running: number;
  };
  performance: {
    avg_job_time: number;
    jobs_per_minute: number;
  };
  type: string;
}

export default function WorkersPage() {
  const { t } = useTranslations();
  const [stats, setStats] = useState<WorkerStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchStats = async () => {
    try {
      const data = await api.getWorkerStats();
      setStats(data);
      setLastUpdated(new Date());
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to fetch worker stats:', error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Activity className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">{t('workers.loadingStats')}</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <p className="text-muted-foreground">{t('workers.loadError')}</p>
        </div>
      </div>
    );
  }

  const totalWorkers = stats.workers.length;
  const runningWorkers = stats.workers.filter(w => w.status === 'running').length;
  const successRate = stats.jobs.processed + stats.jobs.failed > 0
    ? ((stats.jobs.processed / (stats.jobs.processed + stats.jobs.failed)) * 100).toFixed(1)
    : '0.0';

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">{t('workers.title')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('workers.subtitle')}
          </p>
        </div>
        <div className="text-right">
          <div className="text-sm text-muted-foreground">{t('workers.lastUpdated')}</div>
          <div className="text-sm font-medium">{lastUpdated.toLocaleTimeString()}</div>
          <div className="text-xs text-muted-foreground mt-1">
            {t('workers.type')} <span className="font-mono">{stats.type}</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Workers */}
        <div className="bg-card border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t('workers.totalWorkers')}</p>
              <p className="text-3xl font-bold mt-2">{totalWorkers}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {runningWorkers} {t('workers.running')}
              </p>
            </div>
            <Activity className="h-12 w-12 text-blue-500 dark:text-blue-400 opacity-80" />
          </div>
        </div>

        {/* Pending Jobs */}
        <div className="bg-card border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t('workers.pendingJobs')}</p>
              <p className="text-3xl font-bold mt-2">{stats.jobs.pending}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.jobs.running} {t('workers.running')}
              </p>
            </div>
            <Clock className="h-12 w-12 text-yellow-500 dark:text-yellow-400 opacity-80" />
          </div>
        </div>

        {/* Processed Jobs */}
        <div className="bg-card border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t('workers.processed')}</p>
              <p className="text-3xl font-bold mt-2">{stats.jobs.processed}</p>
              <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                {t('workers.successRate')} {successRate}%
              </p>
            </div>
            <CheckCircle className="h-12 w-12 text-green-500 dark:text-green-400 opacity-80" />
          </div>
        </div>

        {/* Failed Jobs */}
        <div className="bg-card border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t('workers.failedJobs')}</p>
              <p className="text-3xl font-bold mt-2">{stats.jobs.failed}</p>
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                {t('workers.requiresAttention')}
              </p>
            </div>
            <XCircle className="h-12 w-12 text-red-500 dark:text-red-400 opacity-80" />
          </div>
        </div>
      </div>

      {/* Queues Section */}
      {stats.queues.length > 0 && (
        <div className="bg-card border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">{t('workers.activeQueues')}</h2>
          <div className="space-y-3">
            {stats.queues.map((queue, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-accent/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <HardDrive className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{queue.name}</p>
                    <p className="text-sm text-muted-foreground capitalize">{queue.type}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{queue.size}</p>
                  <p className="text-xs text-muted-foreground">{t('workers.jobsWaiting')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Workers Grid */}
      <div className="bg-card border rounded-lg p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold mb-4">{t('workers.activeWorkers')} ({totalWorkers})</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.workers.map((worker, index) => (
            <div
              key={index}
              className="border rounded-lg p-4 bg-accent/30 hover:bg-accent/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {worker.status === 'running' ? (
                    <div className="relative">
                      <div className="h-3 w-3 bg-green-500 dark:bg-green-400 rounded-full" />
                      <div className="h-3 w-3 bg-green-500 dark:bg-green-400 rounded-full absolute top-0 left-0 animate-ping" />
                    </div>
                  ) : (
                    <div className="h-3 w-3 bg-muted-foreground rounded-full" />
                  )}
                  <span className="font-medium">
                    {worker.name || `${t('workers.worker')}${worker.id}`}
                  </span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  worker.status === 'running' 
                    ? 'bg-green-500/10 dark:bg-green-400/20 text-green-600 dark:text-green-400' 
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {t(`workers.statusValues.${worker.status}` as any) || worker.status}
                </span>
              </div>
              
              {worker.cpu !== null && worker.cpu !== undefined && (
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Cpu className="h-4 w-4" />
                      <span>{t('workers.cpu')}</span>
                    </div>
                    <span className="font-mono">{worker.cpu.toFixed(1)}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <HardDrive className="h-4 w-4" />
                      <span>{t('workers.memory')}</span>
                    </div>
                    <span className="font-mono">{worker.memory?.toFixed(1)}%</span>
                  </div>
                </div>
              )}
              
              {worker.processes !== undefined && (
                <div className="mt-2 text-sm text-muted-foreground">
                  {worker.processes} {worker.processes !== 1 ? t('workers.processes') : t('workers.process')}
                </div>
              )}
              
              {worker.command && (
                <div className="mt-2 text-xs text-muted-foreground font-mono truncate" title={worker.command}>
                  {worker.command}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useTranslations } from '@/hooks/useTranslations';

interface AppInfo {
  name: string;
  env: string;
  version: string;
  debug: boolean;
  timezone: string;
}

const ENV_COLORS = {
  local: 'bg-blue-500/10 text-blue-500 dark:bg-blue-400/20 dark:text-blue-400',
  development: 'bg-blue-500/10 text-blue-500 dark:bg-blue-400/20 dark:text-blue-400',
  staging: 'bg-yellow-500/10 text-yellow-500 dark:bg-yellow-400/20 dark:text-yellow-400',
  production: 'bg-green-500/10 text-green-500 dark:bg-green-400/20 dark:text-green-400',
} as const;

export function AppInfo() {
  const { t } = useTranslations();
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);

  useEffect(() => {
    const fetchAppInfo = async () => {
      try {
        const data = await api.getAppInfo();
        setAppInfo(data);
      } catch (error) {
        console.error('Failed to fetch app info:', error);
      }
    };

    fetchAppInfo();
  }, []);

  if (!appInfo) {
    return null;
  }

  const envColor = ENV_COLORS[appInfo.env as keyof typeof ENV_COLORS] || ENV_COLORS.production;

  return (
    <div className="px-3 py-3 border-t mt-auto">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-semibold text-muted-foreground truncate">
            {appInfo.name}
          </div>
          <div className={`text-[10px] px-1.5 py-0.5 rounded font-medium uppercase ${envColor}`}>
            {t(`common.env.${appInfo.env}` as any) || appInfo.env}
          </div>
        </div>
        <div className="text-[10px] text-muted-foreground/60">
          {t('common.version')} {appInfo.version}
        </div>
      </div>
    </div>
  );
}

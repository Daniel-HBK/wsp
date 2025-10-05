'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  trend?: {
    value: number;
    label: string;
  };
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  variant = 'default',
}: StatCardProps) {
  const variantStyles = {
    default: {
      bg: 'bg-primary/10 dark:bg-primary/20',
      icon: 'text-primary',
      trend: 'text-primary',
    },
    success: {
      bg: 'bg-green-100 dark:bg-green-900/30',
      icon: 'text-green-600 dark:text-green-400',
      trend: 'text-green-600 dark:text-green-400',
    },
    warning: {
      bg: 'bg-yellow-100 dark:bg-yellow-900/30',
      icon: 'text-yellow-600 dark:text-yellow-400',
      trend: 'text-yellow-600 dark:text-yellow-400',
    },
    error: {
      bg: 'bg-red-100 dark:bg-red-900/30',
      icon: 'text-red-600 dark:text-red-400',
      trend: 'text-red-600 dark:text-red-400',
    },
    info: {
      bg: 'bg-blue-100 dark:bg-blue-900/30',
      icon: 'text-blue-600 dark:text-blue-400',
      trend: 'text-blue-600 dark:text-blue-400',
    },
  };

  const styles = variantStyles[variant];

  return (
    <Card>
      <CardContent className="p-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs font-medium text-muted-foreground">{title}</p>
            <h3 className="text-xl font-bold mt-0.5">{value}</h3>
            {description && (
              <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
            )}
            {trend && (
              <div className="flex items-center gap-1 mt-0.5">
                <span
                  className={cn(
                    'text-xs font-medium',
                    trend.value > 0 ? styles.trend : 'text-muted-foreground'
                  )}
                >
                  {trend.value > 0 ? '+' : ''}
                  {trend.value}
                </span>
                <span className="text-xs text-muted-foreground">{trend.label}</span>
              </div>
            )}
          </div>
          {Icon && (
            <div className={cn('rounded-lg p-1.5', styles.bg)}>
              <Icon className={cn('h-4 w-4', styles.icon)} />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

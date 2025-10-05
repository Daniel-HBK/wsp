'use client';

import React from 'react';
import { Input, Button, Badge } from '@/components/ui';
import { Search, X, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslations } from '@/hooks/useTranslations';

interface FilterBarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  filters?: FilterOption[];
  activeFilters?: string[];
  onFilterToggle?: (filterId: string) => void;
  onClearAll?: () => void;
  className?: string;
}

interface FilterOption {
  id: string;
  label: string;
  count?: number;
}

export function FilterBar({
  searchValue = '',
  onSearchChange,
  filters = [],
  activeFilters = [],
  onFilterToggle,
  onClearAll,
  className,
}: FilterBarProps) {
  const { t } = useTranslations();
  const hasActiveFilters = activeFilters.length > 0 || searchValue.length > 0;

  return (
    <div className={cn('space-y-4', className)}>
      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1">
          <Input
            placeholder={t('common.searchPlaceholder')}
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            rightIcon={
              searchValue && (
                <button
                  onClick={() => onSearchChange?.('')}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )
            }
          />
        </div>
        {hasActiveFilters && (
          <Button variant="outline" onClick={onClearAll}>
            {t('common.clearAll')}
          </Button>
        )}
      </div>

      {/* Filter Badges */}
      {filters.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Filter className="h-4 w-4" />
            <span>{t('common.filters')}:</span>
          </div>
          {filters.map((filter) => {
            const isActive = activeFilters.includes(filter.id);
            return (
              <button
                key={filter.id}
                onClick={() => onFilterToggle?.(filter.id)}
                className={cn(
                  'inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                )}
              >
                {filter.label}
                {filter.count !== undefined && (
                  <span className="ms-1 opacity-75">({filter.count})</span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{t('common.active')}:</span>
          {searchValue && (
            <Badge variant="secondary" size="sm">
              {t('common.search')}: "{searchValue}"
            </Badge>
          )}
          {activeFilters.map((filterId) => {
            const filter = filters.find((f) => f.id === filterId);
            return filter ? (
              <Badge key={filterId} variant="secondary" size="sm">
                {filter.label}
              </Badge>
            ) : null;
          })}
        </div>
      )}
    </div>
  );
}

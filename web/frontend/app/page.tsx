"use client";

import React, { useState } from "react";
import { ProductList, FilterBar, StatsOverview } from "@/components/features";
import { useTranslations } from "@/hooks/useTranslations";

export default function HomePage() {
  const [searchValue, setSearchValue] = useState("");
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [perPage, setPerPage] = useState(8);
  const { t } = useTranslations();

  const filters = [
    { id: "valid", label: t('products.filters.valid') },
    { id: "invalid", label: t('products.filters.invalid') },
    { id: "high_quality", label: t('products.filters.highQuality') },
  ];

  const handleFilterToggle = (filterId: string) => {
    setActiveFilters((prev) =>
      // Only allow one filter at a time - replace instead of adding
      prev.includes(filterId) ? [] : [filterId]
    );
  };

  const handleClearAll = () => {
    setSearchValue("");
    setActiveFilters([]);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">{t('products.title')}</h1>
        <p className="text-muted-foreground mt-1.5">
          {t('products.browseProducts')}
        </p>
      </div>

      {/* Statistics */}
      <StatsOverview />

      {/* Filters and Per Page Selector */}
      <div className="flex flex-col gap-4">
        <FilterBar
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          filters={filters}
          activeFilters={activeFilters}
          onFilterToggle={handleFilterToggle}
          onClearAll={handleClearAll}
        />

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          <label className="text-sm font-medium text-muted-foreground">
            {t('products.show')}:
          </label>
          <select
            value={perPage}
            onChange={(e) => setPerPage(Number(e.target.value))}
            className="px-3 py-1.5 border border-input bg-background rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value={8}>8</option>
            <option value={16}>16</option>
            <option value={32}>32</option>
            <option value={64}>64</option>
            <option value={128}>128</option>
            <option value={256}>256</option>
          </select>
          <span className="text-sm text-muted-foreground">{t('products.perPage')}</span>
        </div>
      </div>

      {/* Products List */}
      <ProductList
        search={searchValue}
        filters={activeFilters}
        limit={perPage}
      />
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { TaskList, FilterBar } from "@/components/features";
import { Button } from "@/components/ui";
import { useTranslations } from "@/hooks/useTranslations";
import Link from "next/link";
import { Plus } from "lucide-react";

export default function TasksPage() {
  const [searchValue, setSearchValue] = useState("");
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const { t } = useTranslations();

  const filters = [
    { id: "pending", label: t("tasks.status.pending") },
    { id: "running", label: t("tasks.status.running") },
    { id: "completed", label: t("tasks.status.completed") },
    { id: "failed", label: t("tasks.status.failed") },
    { id: "cancelled", label: t("tasks.status.cancelled") },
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">{t('tasks.title')}</h1>
          <p className="text-muted-foreground mt-1.5">
            {t('tasks.subtitle')}
          </p>
        </div>
        <Link href="/create" draggable={false}>
          <Button leftIcon={<Plus className="h-4 w-4" />}>{t('tasks.createTask')}</Button>
        </Link>
      </div>

      {/* Filters */}
      <FilterBar
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        filters={filters}
        activeFilters={activeFilters}
        onFilterToggle={handleFilterToggle}
        onClearAll={handleClearAll}
      />

      {/* Tasks List */}
      <TaskList search={searchValue} filters={activeFilters} />
    </div>
  );
}

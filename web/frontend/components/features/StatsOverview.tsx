"use client";

import React from "react";
import { useProductStats } from "@/hooks";
import { StatCard } from "./StatCard";
import { Spinner } from "@/components/ui";
import { useTranslations } from "@/hooks/useTranslations";
import {
  Package,
  CheckCircle,
  Globe,
  TrendingUp,
  Clock,
  Award,
} from "lucide-react";
import { formatNumber } from "@/lib/utils";

export function StatsOverview() {
  const { data: stats, isLoading } = useProductStats();
  const { t } = useTranslations();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" text={t("common.loading")} />
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-6 gap-2">
      {/* Total Products */}
      <StatCard
        title={t("stats.totalProducts")}
        value={formatNumber(stats.total_products)}
        icon={Package}
        variant="default"
        trend={{
          value: stats.recent_activity.today,
          label: t("stats.timeRange.today"),
        }}
      />

      {/* Valid Products */}
      <StatCard
        title={t("stats.validProducts")}
        value={formatNumber(stats.valid_products)}
        description={
          stats.total_products > 0
            ? `${((stats.valid_products / stats.total_products) * 100).toFixed(
                1
              )}% ${t("products.availability.in_stock").toLowerCase()}`
            : undefined
        }
        icon={CheckCircle}
        variant="success"
      />

      {/* Average Quality */}
      <StatCard
        title={t("stats.avgQualityScore")}
        value={
          stats.avg_quality_score != null
            ? stats.avg_quality_score.toFixed(1)
            : "0"
        }
        description={t("stats.outOf100")}
        icon={TrendingUp}
        variant={
          stats.avg_quality_score >= 80
            ? "success"
            : stats.avg_quality_score >= 60
            ? "warning"
            : "error"
        }
      />

      {/* Unique Domains */}
      <StatCard
        title={t("stats.uniqueDomains")}
        value={formatNumber(stats.by_domain.length)}
        description={t("stats.sourcesTracked")}
        icon={Globe}
        variant="default"
      />

      {/* High Quality Products */}
      <StatCard
        title={t("stats.highQuality")}
        value={formatNumber(stats.quality_distribution.high)}
        description={
          stats.total_products > 0
            ? `${(
                (stats.quality_distribution.high / stats.total_products) *
                100
              ).toFixed(1)}% ${t("stats.totalProducts").toLowerCase()}`
            : undefined
        }
        icon={CheckCircle}
      />

      {/* This Week Activity */}
      <StatCard
        title={t("stats.thisWeek")}
        value={stats.recent_activity.this_week}
        description={t("stats.productsScraped")}
        icon={TrendingUp}
        variant="info"
        trend={{
          value: stats.recent_activity.this_week - stats.recent_activity.today,
          label: t("stats.vsToday"),
        }}
      />
    </div>
  );
}

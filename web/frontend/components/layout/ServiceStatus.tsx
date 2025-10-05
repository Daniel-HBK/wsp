"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { ChevronDown, ChevronRight, ChevronLeft } from "lucide-react";
import { useTranslations } from "@/hooks/useTranslations";

interface ServiceHealth {
  status: "healthy" | "unhealthy" | "unreachable" | "error";
  service: string;
  version?: string;
  timestamp: string;
  response_time_ms?: number;
  error?: string;
  workers?: number;
  processes?: number;
  connected_clients?: number;
  used_memory_human?: string;
}

interface AllServicesHealth {
  golang_proxy: ServiceHealth;
  redis: ServiceHealth;
  queue: ServiceHealth;
}

export function ServiceStatus() {
  const { t, locale } = useTranslations();
  const [services, setServices] = useState<AllServicesHealth | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedWorkers, setExpandedWorkers] = useState(false);

  const STATUS_CONFIG = {
    healthy: {
      color: "text-green-500 dark:text-green-400",
      bgColor: "bg-green-500 dark:bg-green-400",
      label: t("workers.healthy"),
      description: t("workers.allSystemsOperational"),
    },
    unhealthy: {
      color: "text-yellow-500 dark:text-yellow-400",
      bgColor: "bg-yellow-500 dark:bg-yellow-400",
      label: t("workers.degraded"),
      description: t("workers.serviceIssues"),
    },
    unreachable: {
      color: "text-red-500 dark:text-red-400",
      bgColor: "bg-red-500 dark:bg-red-400",
      label: t("workers.offline"),
      description: t("workers.cannotReach"),
    },
    error: {
      color: "text-red-500 dark:text-red-400",
      bgColor: "bg-red-500 dark:bg-red-400",
      label: t("workers.unhealthy"),
      description: t("workers.serviceError"),
    },
    loading: {
      color: "text-muted-foreground",
      bgColor: "bg-muted-foreground",
      label: t("workers.checking"),
      description: t("workers.checkingStatus"),
    },
  };

  const SERVICE_NAMES = {
    golang_proxy: t("workers.proxy"),
    redis: t("workers.redis"),
    database: t("workers.database"),
    queue: t("workers.title"),
  };

  const checkHealth = async () => {
    try {
      const data = await api.getAllServicesHealth();
      setServices(data.services as AllServicesHealth);
      setIsLoading(false);
    } catch (error) {
      console.error("Failed to check services health:", error);
      // Don't clear services on error - keep showing last known state
      if (isLoading) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    checkHealth();
    // OPTIMIZATION: Increased from 10s to 20s to reduce backend load
    // Health status doesn't change frequently, 20s is acceptable
    const interval = setInterval(checkHealth, 20000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading && !services) {
    return (
      <div className="px-3 py-2 mt-4 border-t">
        <div className="text-xs text-muted-foreground">
          {t("workers.checkingStatus")}
        </div>
      </div>
    );
  }

  if (!services) {
    return (
      <div className="px-3 py-2 mt-4 border-t">
        <div className="text-xs text-destructive">
          {t("workers.serviceError")}
        </div>
      </div>
    );
  }

  return (
    <div className="px-3 py-2 mt-4 border-t space-y-2">
      <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
        {t("workers.status")}
      </div>
      {Object.entries(services).map(([key, service]) => {
        const status = service.status || "error";
        const config =
          STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] ||
          STATUS_CONFIG.error;
        const serviceName =
          SERVICE_NAMES[key as keyof typeof SERVICE_NAMES] || key;

        return (
          <div key={key}>
            <div
              className={`flex items-center justify-between gap-2 ${
                key === "queue" && service.workers && service.workers > 0
                  ? "cursor-pointer hover:bg-accent/30 rounded px-1 -mx-1"
                  : ""
              }`}
              onClick={() =>
                key === "queue" &&
                service.workers &&
                service.workers > 0 &&
                setExpandedWorkers(!expandedWorkers)
              }
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="relative flex-shrink-0">
                  <div className={`h-2 w-2 rounded-full ${config.bgColor}`} />
                  {status === "healthy" && (
                    <div
                      className={`h-2 w-2 rounded-full ${config.bgColor} absolute top-0 left-0 animate-ping`}
                    />
                  )}
                </div>
                <div className="text-[11px] font-medium text-muted-foreground truncate">
                  {serviceName}
                </div>
                {/* Chevron for Workers - right after name */}
                {key === "queue" && service.workers && service.workers > 0 && (
                  <div className="flex-shrink-0">
                    {expandedWorkers ? (
                      <ChevronDown className="h-3 w-3 text-muted-foreground" />
                    ) : locale === "ar" ? (
                      <ChevronLeft className="h-3 w-3 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-3 w-3 text-muted-foreground" />
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5 flex-shrink-0">
                {/* Database Driver */}
                {key === "golang_proxy" &&
                  service.version &&
                  status === "healthy" && (
                    <div className="text-[10px] text-muted-foreground/60">
                      {t("common.versionShort")}
                      {service.version}
                    </div>
                  )}
                {/* Redis Memory */}
                {key === "redis" &&
                  service.used_memory_human &&
                  status === "healthy" && (
                    <div className="text-[10px] text-muted-foreground/60">
                      {service.used_memory_human}
                    </div>
                  )}

                {/* Database Driver */}
                {key === "database" &&
                  service.driver &&
                  status === "healthy" && (
                    <div className="text-[10px] text-muted-foreground/60 capitalize">
                      {service.driver}
                    </div>
                  )}

                {/* Response Time */}
                {service.response_time_ms && status === "healthy" && (
                  <div className="text-[10px] text-muted-foreground/60">
                    {service.response_time_ms}ms
                  </div>
                )}

                {/* Queue Workers Count */}
                {key === "queue" && service.workers !== undefined && (
                  <div className="text-[10px] text-muted-foreground/60">
                    {service.workers}w
                  </div>
                )}

                {/* Status Indicator */}
                <div className={`text-[10px] ${config.color}`}>
                  {status === "healthy" ? "✓" : "✗"}
                </div>
              </div>
            </div>

            {/* Expandable Workers Details */}
            {key === "queue" && expandedWorkers && service.workers && (
              <div className="ms-5 mt-2 space-y-1 animate-in slide-in-from-top-2 duration-200">
                <div className="text-[10px] text-muted-foreground/60 mb-1">
                  {t("workers.stats.activeWorkers")}:
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {Array.from(
                    { length: Math.min(service.workers || 0, 20) },
                    (_, i) => (
                      <div
                        key={i}
                        className="h-4 w-4 bg-green-500/20 dark:bg-green-400/20 border border-green-500/40 dark:border-green-400/40 rounded flex items-center justify-center"
                        title={`Worker #${i + 1}`}
                      >
                        <div className="h-1.5 w-1.5 bg-green-500 dark:bg-green-400 rounded-full" />
                      </div>
                    )
                  )}
                </div>
                {(service.workers || 0) > 20 && (
                  <div className="text-[9px] text-muted-foreground/50 mt-1">
                    +{(service.workers || 0) - 20} more workers
                  </div>
                )}
                {service.processes !== undefined && (
                  <div className="text-[10px] text-muted-foreground/60 mt-1">
                    {service.processes} process
                    {service.processes !== 1 ? "es" : ""}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

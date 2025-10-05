"use client";

import React, { useState, useEffect } from "react";
import { useProducts } from "@/hooks";
import {
  Card,
  CardContent,
  Button,
  Spinner,
} from "@/components/ui";
import { ProductCard } from "./ProductCard";
import { RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { useTranslations } from "@/hooks/useTranslations";

interface ProductListProps {
  domain?: string;
  limit?: number;
  showPagination?: boolean;
  search?: string;
  filters?: string[];
}

export function ProductList({
  domain,
  limit = 6,
  showPagination = true,
  search,
  filters = [],
}: ProductListProps) {
  const { t } = useTranslations();
  const [page, setPage] = useState(1);

  // Reset page to 1 when filters, search, or limit changes
  useEffect(() => {
    setPage(1);
  }, [search, filters, limit]);

  // Build query params based on filters
  const queryParams: any = {
    domain,
    per_page: limit,
    page,
    sort_by: "scraped_at",
    sort_order: "desc" as const,
  };

  // Add search if provided
  if (search && search.trim()) {
    queryParams.search = search.trim();
  }

  // Map filter IDs to API parameters
  if (filters.includes("valid")) {
    queryParams.is_valid = true;
  } else if (filters.includes("invalid")) {
    queryParams.is_valid = false;
  }

  if (filters.includes("high_quality")) {
    queryParams.min_quality = 80;
  }

  const { data, isLoading, error, refetch, isRefetching } =
    useProducts(queryParams, {
      enablePolling: true,
      pollInterval: 30000, // Refresh every 30 seconds
    });

  // Show error toast when products fail to load
  useEffect(() => {
    if (error) {
      toast.error(t('products.messages.loadError'));
    }
  }, [error, t]);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12">
          <Spinner size="lg" text={t('common.loading')} />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <p className="text-destructive mb-4">{t('products.messages.loadError')}</p>
            <Button onClick={() => refetch()}>{t('common.retry')}</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const products = data?.data || [];
  const meta = data?.meta;

  return (
    <Card>
      <CardContent className="pt-5 pb-4">
        <div className="flex items-center justify-end mb-3">
          <Button
            variant="outline"
            size="sm"
            leftIcon={
              <RefreshCw
                className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`}
              />
            }
            onClick={() => refetch()}
            disabled={isRefetching}
          >
            {t('common.refresh')}
          </Button>
        </div>
        {products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">{t('products.noProducts')}</p>
          </div>
        ) : (
          <>
            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {showPagination && meta && meta.last_page > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
                <p className="text-xs sm:text-sm text-muted-foreground text-center sm:text-left">
                  {t('common.showing')} {meta.from} {t('common.to')} {meta.to} {t('common.of')} {meta.total} {t('products.title').toLowerCase()}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                  >
                    {t('common.previous')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page + 1)}
                    disabled={page === meta.last_page}
                  >
                    {t('common.next')}
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

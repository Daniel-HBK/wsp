"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  Badge,
  Button,
} from "@/components/ui";
import { Product } from "@/types";
import {
  formatPrice,
  formatRelativeTime,
  getQualityColor,
  getQualityLabel,
  extractDomain,
} from "@/lib/utils";
import { ExternalLink, CheckCircle2, AlertTriangle, Copy } from "lucide-react";
import { useTranslations } from "@/hooks/useTranslations";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { t, locale } = useTranslations();
  
  return (
    <Card className="flex flex-col h-full">
      <CardContent className="p-3 sm:p-4 flex-1">
        <div className="flex gap-3 sm:gap-4">
          {/* Product Image */}
          <div className="flex-shrink-0">
            {product.image_url ? (
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-md overflow-hidden bg-muted border border-border flex items-center justify-center">
                <Image
                  src={product.image_url}
                  alt={product.title}
                  fill
                  className="object-contain p-2"
                  draggable={false}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = "none";
                  }}
                />
              </div>
            ) : (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-md bg-muted border border-border flex items-center justify-center">
                <span className="text-muted-foreground text-xs">{t('products.card.noImage')}</span>
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="flex-1 min-w-0">
            {/* Title */}
            <h3 className="font-medium text-xs sm:text-sm mb-2 line-clamp-2">
              {product.title}
            </h3>

            {/* Price */}
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-base sm:text-lg font-bold text-primary">
                {product.formatted_price ||
                  formatPrice(product.price, product.currency)}
              </span>
              {product.currency && (
                <Badge variant="secondary" size="sm">
                  {product.currency}
                </Badge>
              )}
            </div>

            {/* Quality & Status */}
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge
                className={getQualityColor(product.quality_score)}
                size="sm"
              >
                {product.quality_score >= 80 ? t('products.quality.high') : product.quality_score >= 60 ? t('products.quality.medium') : t('products.quality.low')} {t('products.card.quality')} (
                {product.quality_score})
              </Badge>
              {product.is_valid ? (
                <Badge variant="success" size="sm">
                  <CheckCircle2 className="h-3 w-3" />
                  {t('products.card.valid')}
                </Badge>
              ) : (
                <Badge variant="error" size="sm">
                  <AlertTriangle className="h-3 w-3" />
                  {t('products.card.invalid')}
                </Badge>
              )}
              {product.scrape_count > 1 && (
                <Badge
                  variant="warning"
                  size="sm"
                  className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-orange-300 dark:border-orange-700"
                >
                  <Copy className="h-3 w-3" />
                  {t('products.card.duplicate')} ({product.scrape_count}x)
                </Badge>
              )}
            </div>

            {/* Domain & Date */}
            <div className="text-xs text-muted-foreground space-y-1">
              <p>
                {t('products.card.domain')}: <span className="font-medium">{product.domain}</span>
              </p>
              <p>{t('products.card.scraped')}: {formatRelativeTime(product.scraped_at, locale)}</p>
            </div>
          </div>
        </div>
      </CardContent>

      {/* Footer with Actions */}
      <CardFooter className="bg-muted/50 p-3 sm:p-4 pt-3">
        <div className="flex items-center justify-between w-full gap-2">
          <Link href={`/products/${product.id}`} draggable={false}>
            <Button variant="outline" size="sm">
              {t('products.actions.viewDetails')}
            </Button>
          </Link>
          <a
            href={product.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex"
            draggable={false}
          >
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ExternalLink className="h-3 w-3" />}
            >
              {t('products.actions.source')}
            </Button>
          </a>
        </div>
      </CardFooter>
    </Card>
  );
}

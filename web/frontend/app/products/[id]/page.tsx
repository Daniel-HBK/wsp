'use client';

import React from 'react';
import { useProduct } from '@/hooks';
import { useTranslations } from '@/hooks/useTranslations';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Spinner, Alert } from '@/components/ui';
import { ArrowLeft, ArrowRight, ExternalLink, CheckCircle2, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { formatPrice, formatRelativeTime, getQualityColor, getQualityLabel } from '@/lib/utils';

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const productId = params.id;
  const { t, locale } = useTranslations();
  const { data: product, isLoading, error } = useProduct(productId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" text="Loading product..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <Alert variant="error" title="Error" description="Failed to load product" />
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <Link href="/products" draggable={false}>
          <Button 
            variant="ghost" 
            size="sm" 
            leftIcon={<ArrowLeft className="h-4 w-4 rtl:rotate-180" />}
          >
            {t('products.details.backToProducts')}
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Image */}
        <div className="lg:col-span-1">
          <Card className="lg:sticky lg:top-6">
            <CardContent className="p-4">
              {product.image_url ? (
                <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-muted border border-border">
                  <Image
                    src={product.image_url}
                    alt={product.title}
                    fill
                    className="object-contain p-4"
                    draggable={false}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                </div>
              ) : (
                <div className="w-full aspect-square rounded-lg bg-muted border border-border flex items-center justify-center">
                  <span className="text-muted-foreground">No Image</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Info Card */}
          <Card>
            <CardContent className="p-6">
              {/* Status Badges */}
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                {product.is_valid ? (
                  <Badge variant="success" className="text-xs">
                    <CheckCircle2 className="h-3 w-3" />
                    {t('products.details.validProduct')}
                  </Badge>
                ) : (
                  <Badge variant="error" className="text-xs">
                    <AlertTriangle className="h-3 w-3" />
                    {t('products.details.invalid')}
                  </Badge>
                )}
                <Badge className={`${getQualityColor(product.quality_score)} text-xs`}>
                  {product.quality_score >= 80 ? t('products.quality.high') : product.quality_score >= 60 ? t('products.quality.medium') : t('products.quality.low')} {t('products.card.quality')}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {t('products.details.score')}: {product.quality_score}/100
                </Badge>
              </div>

              {/* Title */}
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-4 leading-tight">
                {product.title}
              </h1>

              {/* Price Section */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4 sm:p-6 mb-6 border border-blue-100 dark:border-blue-800">
                <p className="text-sm font-medium text-muted-foreground mb-1">{t('products.details.price')}</p>
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-2xl sm:text-3xl lg:text-4xl font-bold text-blue-600 dark:text-blue-400">
                    {product.formatted_price || formatPrice(product.price, product.currency)}
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    {product.currency}
                  </Badge>
                </div>
              </div>

              {/* Action Button */}
              <a
                href={product.source_url}
                target="_blank"
                rel="noopener noreferrer"
                draggable={false}
                className="block"
              >
                <Button
                  className="w-full"
                  size="lg"
                  rightIcon={<ExternalLink className="h-5 w-5" />}
                >
                  {t('products.details.viewOn')} {product.domain}
                </Button>
              </a>
            </CardContent>
          </Card>

          {/* Product Information Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('products.details.productInformation')}</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-muted rounded-lg p-4">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                  {t('products.details.sourceDomain')}
                </p>
                <p className="font-semibold">{product.domain}</p>
              </div>
              
              <div className="bg-muted rounded-lg p-4">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                  {t('products.details.currency')}
                </p>
                <p className="font-semibold">{product.currency}</p>
              </div>
              
              <div className="bg-muted rounded-lg p-4">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                  {t('products.details.timesScraped')}
                </p>
                <p className="font-semibold">{product.scrape_count}x</p>
              </div>
              
              <div className="bg-muted rounded-lg p-4">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                  {t('products.details.qualityScore')}
                </p>
                <p className="font-semibold">{product.quality_score}/100</p>
              </div>
              
              <div className="bg-muted rounded-lg p-4">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                  {t('products.details.firstScraped')}
                </p>
                <p className="font-semibold">{formatRelativeTime(product.scraped_at, locale)}</p>
              </div>
              
              <div className="bg-muted rounded-lg p-4">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                  {t('products.details.lastUpdated')}
                </p>
                <p className="font-semibold">{formatRelativeTime(product.last_updated_at, locale)}</p>
              </div>
            </CardContent>
          </Card>

          {/* Validation Errors */}
          {product.validation_errors && product.validation_errors.length > 0 && (
            <Card className="border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20">
              <CardHeader>
                <div className="inline-flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-800 dark:text-yellow-400" />
                  <CardTitle className="text-lg text-yellow-800 dark:text-yellow-400">
                    {t('products.details.validationIssues')}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {product.validation_errors.map((error, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-yellow-900 dark:text-yellow-200 bg-background rounded-lg p-3 border border-yellow-200 dark:border-yellow-800">
                      <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
                      <span>{error}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

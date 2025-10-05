'use client';

import { ScrapeForm } from '@/components/features';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui';
import { useTranslations } from '@/hooks/useTranslations';

export default function CreateTaskPage() {
  const { t } = useTranslations();
  
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5">
      {/* Header */}
      <div>
        <Link href="/" draggable={false}>
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4 rtl:rotate-180" />}>
            {t('create.backToProducts')}
          </Button>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold mt-5">{t('create.title')}</h1>
        <p className="text-muted-foreground mt-1.5">
          {t('create.subtitle')}
        </p>
      </div>

      {/* Scrape Form */}
      <div className="max-w-4xl">
        <ScrapeForm />
      </div>
    </div>
  );
}

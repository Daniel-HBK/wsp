'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Plus, ListChecks, Package, BarChart3, Telescope, Activity, Users, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ServiceStatus } from './ServiceStatus';
import { AppInfo } from './AppInfo';
import { Button } from '@/components/ui';
import { useTranslations } from '@/hooks/useTranslations';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:8000';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { t } = useTranslations();

  const navItems = [
    { href: '/', label: t('nav.products'), icon: Package },
    { href: '/create', label: t('nav.create'), icon: Plus },
    { href: '/tasks', label: t('nav.tasks'), icon: ListChecks },
    { href: '/stats', label: t('nav.stats'), icon: BarChart3 },
  ];

  const adminTools = [
    { href: '/workers', label: t('nav.workers'), icon: Users, external: false },
    { href: `${BACKEND_URL}/telescope`, label: t('nav.telescope'), icon: Telescope, external: true },
    { href: `${BACKEND_URL}/horizon`, label: t('nav.horizon'), icon: Activity, external: true },
  ];

  const handleLinkClick = () => {
    // Close mobile menu when a link is clicked
    if (onClose) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:sticky top-0 start-0 z-40 w-64 border-e bg-card h-screen lg:h-[calc(100vh-4rem)] overflow-y-auto transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0 rtl:translate-x-full rtl:lg:translate-x-0"
        )}
      >
        {/* Mobile Close Button */}
        <div className="lg:hidden flex items-center justify-between p-4 border-b">
          <span className="font-semibold text-sm">{t('nav.menu')}</span>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="space-y-1 p-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
              draggable={false}
              onClick={handleLinkClick}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}

        {/* Admin Tools Section */}
        <div className="pt-4 mt-4 border-t">
          <div className="px-3 pb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {t('nav.adminTools')}
          </div>
          {adminTools.map((tool) => {
            const Icon = tool.icon;
            const isActive = !tool.external && pathname === tool.href;
            
            if (tool.external) {
              return (
                <a
                  key={tool.href}
                  href={tool.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )}
                  draggable={false}
                  onClick={handleLinkClick}
                >
                  <Icon className="h-4 w-4" />
                  {tool.label}
                </a>
              );
            }
            
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
                draggable={false}
                onClick={handleLinkClick}
              >
                <Icon className="h-4 w-4" />
                {tool.label}
              </Link>
            );
          })}
        </div>

        {/* Service Status */}
        <ServiceStatus />

        {/* App Information */}
        <AppInfo />
      </nav>
      </aside>
    </>
  );
}

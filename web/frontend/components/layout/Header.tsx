"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Package, Menu } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useTranslations } from "@/hooks/useTranslations";

interface HeaderProps {
  onMenuToggle?: () => void;
}

export function Header({ onMenuToggle }: HeaderProps) {
  const [appName, setAppName] = useState("");
  const [appVersion, setAppVersion] = useState("");
  const { t, locale } = useTranslations();

  useEffect(() => {
    const fetchAppInfo = async () => {
      try {
        const data = await api.getAppInfo();
        setAppName(data.name);
        setAppVersion(data.version);
      } catch (error) {
        console.error("Failed to fetch app info:", error);
        // Keep default name on error
      }
    };

    fetchAppInfo();
  }, []);

  return (
    <header className="border-b bg-card sticky top-0 z-50">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 gap-3">
        <div className="flex items-center gap-3">
          {/* Mobile Menu Toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onMenuToggle}
            className="lg:hidden"
            aria-label="Toggle menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold text-xl"
            draggable={false}
          >
            <Package className="h-6 w-6 text-primary" />
            <span>{appName}</span>
            {appVersion && (
              <span className="text-sm font-normal text-muted-foreground">
                {t("common.versionShort")}
                {appVersion}
              </span>
            )}
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <LanguageSwitcher />

          {/* Theme Toggle */}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

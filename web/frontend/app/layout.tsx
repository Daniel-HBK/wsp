'use client';

import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import NextTopLoader from 'nextjs-toploader';
import { useState } from 'react';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Web Scraping Platform</title>
        <meta name="description" content="Enterprise-grade web scraping and product data extraction platform" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </head>
      <body className={inter.className} suppressHydrationWarning>
        <NextTopLoader
          color="#3b82f6"
          height={3}
          showSpinner={false}
          speed={200}
          shadow="0 0 10px #3b82f6,0 0 5px #3b82f6"
        />
        <Providers>
          <div className="min-h-screen bg-background">
            <Header onMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
            <div className="flex relative">
              <Sidebar 
                isOpen={isMobileMenuOpen} 
                onClose={() => setIsMobileMenuOpen(false)} 
              />
              <main className="flex-1 w-full lg:w-auto">
                {children}
              </main>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}

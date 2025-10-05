import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, format, parseISO } from "date-fns";
import { ar } from "date-fns/locale";

/**
 * Merge Tailwind CSS classes
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format date to relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: string | Date, locale: string = 'en'): string {
  const dateObj = typeof date === "string" ? parseISO(date) : date;
  return formatDistanceToNow(dateObj, { 
    addSuffix: true,
    locale: locale === 'ar' ? ar : undefined
  });
}

/**
 * Format date to readable format
 */
export function formatDate(
  date: string | Date,
  formatStr: string = "PPP",
  locale: string = 'en'
): string {
  const dateObj = typeof date === "string" ? parseISO(date) : date;
  return format(dateObj, formatStr, {
    locale: locale === 'ar' ? ar : undefined
  });
}

/**
 * Format date and time
 */
export function formatDateTime(date: string | Date, locale: string = 'en'): string {
  return formatDate(date, "PPP p", locale);
}

/**
 * Format duration in seconds to human-readable format
 */
export function formatDuration(seconds: number | null): string {
  if (seconds === null || seconds === undefined) {
    return "N/A";
  }

  if (seconds < 60) {
    return `${seconds}s`;
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (minutes < 60) {
    return `${minutes}m ${remainingSeconds}s`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours}h ${remainingMinutes}m`;
}

/**
 * Format price with currency
 */
export function formatPrice(
  price: number | null,
  currency: string = "EGP"
): string {
  if (price === null || price === undefined) {
    return "N/A";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
  }).format(price);
}

/**
 * Format number with commas
 */
export function formatNumber(num: number | null): string {
  if (num === null || num === undefined) {
    return "0";
  }

  return new Intl.NumberFormat("en-US").format(num);
}

/**
 * Format percentage
 */
export function formatPercent(
  value: number | null,
  decimals: number = 2
): string {
  if (value === null || value === undefined) {
    return "0%";
  }

  return `${value.toFixed(decimals)}%`;
}

/**
 * Format file size
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}

/**
 * Truncate string with ellipsis
 */
export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.substring(0, length) + "...";
}

/**
 * Extract domain from URL
 */
export function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return url;
  }
}

/**
 * Get status color class
 */
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    pending: "bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-300",
    running: "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400",
    processing: "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400",
    completed: "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400",
    success: "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400",
    failed: "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400",
    cancelled: "bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-300",
    skipped: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400",
  };

  return colors[status.toLowerCase()] || "bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-300";
}

/**
 * Get quality color class
 */
export function getQualityColor(score: number): string {
  if (score >= 80) return "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400";
  if (score >= 60) return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400";
  return "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400";
}

/**
 * Get quality label
 */
export function getQualityLabel(score: number): string {
  if (score >= 80) return "High";
  if (score >= 60) return "Medium";
  return "Low";
}

/**
 * Validate URL format
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Parse URLs from text (one per line)
 */
export function parseUrls(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"))
    .filter(isValidUrl);
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand("copy");
      document.body.removeChild(textArea);
      return true;
    } catch {
      document.body.removeChild(textArea);
      return false;
    }
  }
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

/**
 * Sleep/delay function
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

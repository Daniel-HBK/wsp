import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface ScrapingConfig {
  limits: {
    max_urls_per_task: number;
    max_file_size_mb: number;
    allowed_file_extensions: string[];
  };
  defaults: {
    timeout_seconds: number;
    rate_limit_per_minute: number;
    max_retries: number;
  };
  validation: {
    timeout: { min: number; max: number };
    rate_limit: { min: number; max: number };
    max_retries: { min: number; max: number };
  };
}

export function useScrapingConfig() {
  return useQuery<ScrapingConfig>({
    queryKey: ['scraping-config'],
    queryFn: () => api.getScrapingConfig(),
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    refetchOnWindowFocus: false,
  });
}

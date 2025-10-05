import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

/**
 * Hook to fetch products list with auto-refresh
 */
export function useProducts(params?: Parameters<typeof api.getProducts>[0], options?: { enablePolling?: boolean; pollInterval?: number }) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: () => api.getProducts(params),
    staleTime: 30000, // Consider data fresh for 30 seconds
    refetchInterval: options?.enablePolling !== false ? (options?.pollInterval ?? 30000) : false,
  });
}

/**
 * Hook to fetch a single product
 */
export function useProduct(id: number | string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => api.getProduct(id),
    enabled: options?.enabled ?? true,
  });
}

/**
 * Hook to fetch product statistics with auto-refresh
 */
export function useProductStats(options?: { enablePolling?: boolean; pollInterval?: number }) {
  return useQuery({
    queryKey: ['product-stats'],
    queryFn: () => api.getProductStats(),
    staleTime: 30000, // Consider data fresh for 30 seconds
    refetchInterval: options?.enablePolling !== false ? (options?.pollInterval ?? 30000) : false,
  });
}

/**
 * Hook to fetch domains list
 */
export function useDomains() {
  return useQuery({
    queryKey: ['domains'],
    queryFn: () => api.getDomains(),
    staleTime: 300000, // Consider data fresh for 5 minutes
  });
}

/**
 * Hook to fetch products by domain
 */
export function useProductsByDomain(
  domain: string,
  params?: Parameters<typeof api.getProductsByDomain>[1],
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: ['products-by-domain', domain, params],
    queryFn: () => api.getProductsByDomain(domain, params),
    enabled: options?.enabled ?? true,
  });
}

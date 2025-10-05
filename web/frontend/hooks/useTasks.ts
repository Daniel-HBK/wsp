import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ScrapeRequest } from '@/types';
import toast from 'react-hot-toast';

/**
 * Hook to fetch tasks list with automatic polling for active tasks
 * 
 * OPTIMIZATION: Smart polling intervals to reduce backend load:
 * - Active tasks (running/pending): Poll every 5 seconds
 * - Idle state (no active tasks): Poll every 30 seconds
 * - Disabled: Stop polling when explicitly disabled
 */
export function useTasks(params?: Parameters<typeof api.getTasks>[0], options?: {
  enablePolling?: boolean;
  pollInterval?: number;
}) {
  const query = useQuery({
    queryKey: ['tasks', params],
    queryFn: () => api.getTasks(params),
    staleTime: 10000, // Consider data fresh for 10 seconds
    refetchInterval: (query) => {
      // Enable polling by default or if explicitly enabled
      const shouldPoll = options?.enablePolling !== false;
      
      if (!shouldPoll) return false;
      
      // Check if there are any running or pending tasks
      const tasks = query.state.data?.data || [];
      const hasActiveTasks = tasks.some(
        (task: any) => task.status === 'running' || task.status === 'pending'
      );
      
      // Optimized polling intervals:
      // - Active tasks: 5s (reduced from 3s to lower backend load)
      // - Idle: 30s (instead of stopping, keeps UI responsive)
      if (hasActiveTasks) {
        return options?.pollInterval ?? 5000;
      }
      
      return 30000; // Slow poll when idle
    },
  });

  return query;
}

/**
 * Hook to fetch a single task with optional polling
 */
export function useTask(id: number | string, options?: { 
  enabled?: boolean;
  refetchInterval?: number | false;
}) {
  return useQuery({
    queryKey: ['task', id],
    queryFn: () => api.getTask(id),
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval ?? false,
  });
}

/**
 * Hook to fetch task with real-time progress updates
 * 
 * OPTIMIZATION: Poll only while task is active
 */
export function useTaskProgress(id: number | string, options?: { 
  enabled?: boolean;
  pollInterval?: number;
}) {
  const task = useTask(id, {
    enabled: options?.enabled ?? true,
    refetchInterval: options?.pollInterval ?? 3000, // Poll every 3 seconds (optimized from 2s)
  });

  // Stop polling when task is completed
  const shouldPoll = task.data?.status === 'running' || task.data?.status === 'pending';
  
  return {
    ...task,
    refetchInterval: shouldPoll ? (options?.pollInterval ?? 3000) : false,
  };
}

/**
 * Hook to fetch task items
 */
export function useTaskItems(
  id: number | string,
  params?: Parameters<typeof api.getTaskItems>[1],
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: ['task-items', id, params],
    queryFn: () => api.getTaskItems(id, params),
    enabled: options?.enabled ?? true,
  });
}

/**
 * Hook to fetch task statistics
 */
export function useTaskStats(id: number | string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['task-stats', id],
    queryFn: () => api.getTaskStats(id),
    enabled: options?.enabled ?? true,
  });
}

/**
 * Hook to create a scraping task
 */
export function useCreateScrapeTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ScrapeRequest) => api.createScrapeTask(data),
    onSuccess: () => {
      // Invalidate tasks list to refetch
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

/**
 * Hook to upload file for scraping
 */
export function useUploadFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ file, config }: { file: File; config?: Partial<ScrapeRequest> }) =>
      api.uploadFile(file, config),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

/**
 * Hook to retry failed items
 */
export function useRetryTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number | string) => api.retryTask(id),
    onSuccess: (data, id) => {
      // Invalidate task to refetch
      queryClient.invalidateQueries({ queryKey: ['task', id] });
      queryClient.invalidateQueries({ queryKey: ['task-items', id] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success(`Retrying ${data.retried_count} failed items...`);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to retry task');
    },
  });
}

/**
 * Hook to cancel a task
 */
export function useCancelTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number | string) => api.cancelTask(id),
    onSuccess: (_, id) => {
      // Invalidate task to refetch
      queryClient.invalidateQueries({ queryKey: ['task', id] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success(`Task cancelled successfully`);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to cancel task');
    },
  });
}

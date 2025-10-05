import { Task, TaskItem, Product } from './task';

export interface ApiResponse<T> {
  data: T;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  current_page: number;
  from: number;
  last_page: number;
  path: string;
  per_page: number;
  to: number;
  total: number;
}

export interface TasksResponse extends ApiResponse<Task[]> {}
export interface TaskResponse extends ApiResponse<Task> {}
export interface TaskItemsResponse extends ApiResponse<TaskItem[]> {}
export interface ProductsResponse extends ApiResponse<Product[]> {}
export interface ProductResponse extends ApiResponse<Product> {}

export interface ProductStats {
  total_products: number;
  valid_products: number;
  by_domain: DomainStat[];
  avg_quality_score: number;
  quality_distribution: QualityDistribution;
  by_currency: CurrencyStat[];
  recent_activity: RecentActivity;
}

export interface DomainStat {
  domain: string;
  count: number;
}

export interface QualityDistribution {
  high: number;
  medium: number;
  low: number;
}

export interface CurrencyStat {
  currency: string;
  count: number;
}

export interface RecentActivity {
  today: number;
  this_week: number;
  this_month: number;
}

export interface TaskStats {
  id: number;
  status: string;
  type: string;
  progress: {
    total: number;
    succeeded: number;
    failed: number;
    skipped: number;
    pending: number;
    percent: number;
  };
  timing: {
    created_at: string | null;
    started_at: string | null;
    finished_at: string | null;
    duration_seconds: number | null;
  };
  result_summary: any;
  items_by_status: Record<string, number>;
  errors_by_type: Record<string, number>;
  average_latency_ms: number | null;
}

export interface ErrorResponse {
  error: string;
  message: string;
  details?: any;
}

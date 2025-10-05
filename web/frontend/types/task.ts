export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
export type TaskType = 'single_url' | 'bulk_scrape' | 'file_upload';

export interface TaskProgress {
  total: number;
  succeeded: number;
  failed: number;
  skipped: number;
  pending: number;
  percent: number;
  duplicates?: number;
  new_products?: number;
}

export interface TaskConfig {
  timeout_seconds: number;
  max_retries: number;
  rate_limit_per_minute: number;
  delay_between_jobs_seconds: number;
  save_raw_html: boolean;
  raw_html_ttl_hours: number;
  user_agent_rotation: boolean;
}

export interface ResultSummary {
  total: number;
  succeeded: number;
  failed: number;
  skipped: number;
  success_rate: number;
}

export interface Task {
  id: number;
  type: TaskType;
  status: TaskStatus;
  progress: TaskProgress;
  config: TaskConfig;
  idempotency_key: string;
  request_id: string;
  trace_id: string;
  result_summary: ResultSummary | null;
  error_message: string | null;
  started_at: string | null;
  finished_at: string | null;
  estimated_completion_at: string | null;
  duration_seconds: number | null;
  items?: TaskItem[];
  created_at: string;
  updated_at: string;
}

export type TaskItemStatus = 'pending' | 'processing' | 'success' | 'failed' | 'skipped';

export interface TaskItem {
  id: number;
  url: string;
  status: TaskItemStatus;
  attempts: number;
  latency_ms: number | null;
  http_status: number | null;
  product_id: number | null;
  product?: Product;
  error_message: string | null;
  error_type: string | null;
  raw_html?: string;
  raw_html_expires_at: string | null;
  processed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: number;
  title: string;
  price: number | null;
  currency: string;
  formatted_price: string;
  image_url: string | null;
  source_url: string;
  canonical_url: string | null;
  domain: string;
  domain_url: string;
  is_valid: boolean;
  quality_score: number;
  validation_errors: string[] | null;
  has_warnings: boolean;
  is_high_quality: boolean;
  scrape_count: number;
  scraped_at: string;
  last_updated_at: string;
  task_items?: TaskItem[];
  created_at: string;
  updated_at: string;
}

export interface ScrapeRequest {
  url?: string;
  urls?: string[];
  file?: File;
  timeout?: number;
  rate_limit?: number;
  max_retries?: number;
  delay?: number;
  save_raw_html?: boolean;
  raw_html_ttl?: number;
  idempotency_key?: string;
}

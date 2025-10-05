import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import {
  Task,
  TaskItem,
  Product,
  ScrapeRequest,
  TasksResponse,
  TaskResponse,
  TaskItemsResponse,
  ProductsResponse,
  ProductResponse,
  ProductStats,
  TaskStats,
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

class ApiClient {
  private client: AxiosInstance;

  constructor(baseURL: string) {
    this.client = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000, // 30 seconds
    });

    // Add request interceptor to add request ID and locale
    this.client.interceptors.request.use((config) => {
      config.headers['X-Request-ID'] = this.generateRequestId();
      
      // Add locale header for backend localization
      const locale = typeof window !== 'undefined' 
        ? localStorage.getItem('preferred-locale') || 'en'
        : 'en';
      config.headers['X-Locale'] = locale;
      
      return config;
    });

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response) {
          // For health check endpoints, allow 503 responses with valid data
          const isHealthEndpoint = error.config?.url?.includes('/health');
          if (isHealthEndpoint && error.response.status === 503 && error.response.data) {
            return error.response;
          }
          
          // Server responded with error
          const message = error.response.data?.message || error.response.statusText;
          throw new Error(message);
        } else if (error.request) {
          // Request made but no response
          throw new Error('No response from server. Please check your connection.');
        } else {
          // Error in request setup
          throw new Error(error.message);
        }
      }
    );
  }

  private generateRequestId(): string {
    return `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // ========== Scraping Endpoints ==========

  /**
   * Create a new scraping task
   */
  async createScrapeTask(data: ScrapeRequest): Promise<Task> {
    const response = await this.client.post<TaskResponse>('/scrape', data);
    return response.data.data;
  }

  /**
   * Upload file for scraping
   */
  async uploadFile(file: File, config?: Partial<ScrapeRequest>): Promise<Task> {
    const formData = new FormData();
    formData.append('file', file);

    if (config) {
      Object.entries(config).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      });
    }

    const response = await this.client.post<TaskResponse>('/scrape', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.data;
  }

  // ========== Task Endpoints ==========

  /**
   * Get list of tasks with optional filters
   */
  async getTasks(params?: {
    status?: string;
    type?: string;
    from_date?: string;
    to_date?: string;
    request_id?: string;
    trace_id?: string;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
    per_page?: number;
    page?: number;
  }): Promise<TasksResponse> {
    const response = await this.client.get<TasksResponse>('/tasks', { params });
    return response.data;
  }

  /**
   * Get a single task by ID
   */
  async getTask(id: number | string): Promise<Task> {
    const response = await this.client.get<TaskResponse>(`/tasks/${id}`);
    return response.data.data;
  }

  /**
   * Get task items (URLs)
   */
  async getTaskItems(
    id: number | string,
    params?: {
      status?: string;
      error_type?: string;
      search?: string;
      sort_by?: string;
      sort_order?: 'asc' | 'desc';
      per_page?: number;
      page?: number;
    }
  ): Promise<TaskItemsResponse> {
    const response = await this.client.get<TaskItemsResponse>(`/tasks/${id}/items`, { params });
    return response.data;
  }

  /**
   * Get overall tasks statistics
   */
  async getTasksStats(): Promise<{
    total: number;
    by_status: Record<string, number>;
    by_type: Record<string, number>;
    recent_activity: {
      today: number;
      this_week: number;
      this_month: number;
    };
    avg_completion_time: number | null;
  }> {
    const response = await this.client.get('/tasks/stats');
    return response.data;
  }

  /**
   * Get task statistics
   */
  async getTaskStats(id: number | string): Promise<TaskStats> {
    const response = await this.client.get<TaskStats>(`/tasks/${id}/stats`);
    return response.data;
  }

  /**
   * Retry failed items in a task
   */
  async retryTask(id: number | string): Promise<{ message: string; retried_count: number; task: Task }> {
    const response = await this.client.post(`/tasks/${id}/retry`);
    return response.data;
  }

  /**
   * Cancel a running task
   */
  async cancelTask(id: number | string): Promise<{ message: string; task: Task }> {
    const response = await this.client.post(`/tasks/${id}/cancel`);
    return response.data;
  }

  // ========== Product Endpoints ==========

  /**
   * Get list of products with optional filters
   */
  async getProducts(params?: {
    search?: string;
    domain?: string;
    min_price?: number;
    max_price?: number;
    from_date?: string;
    to_date?: string;
    is_valid?: boolean;
    min_quality?: number;
    currency?: string;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
    per_page?: number;
    page?: number;
  }): Promise<ProductsResponse> {
    const response = await this.client.get<ProductsResponse>('/products', { params });
    return response.data;
  }

  /**
   * Get a single product by ID
   */
  async getProduct(id: number | string): Promise<Product> {
    const response = await this.client.get<ProductResponse>(`/products/${id}`);
    return response.data.data;
  }

  /**
   * Get product statistics
   */
  async getProductStats(): Promise<ProductStats> {
    const response = await this.client.get<ProductStats>('/products/stats');
    return response.data;
  }

  /**
   * Get list of domains
   */
  async getDomains(): Promise<Array<{ domain: string; count: number; avg_quality: number }>> {
    const response = await this.client.get('/products/domains');
    return response.data;
  }

  /**
   * Get products by domain
   */
  async getProductsByDomain(
    domain: string,
    params?: {
      min_quality?: number;
      is_valid?: boolean;
      per_page?: number;
      page?: number;
    }
  ): Promise<ProductsResponse> {
    const response = await this.client.get<ProductsResponse>(`/products/domains/${domain}`, { params });
    return response.data;
  }

  // ========== Config Endpoints ==========

  /**
   * Get application information
   */
  async getAppInfo(): Promise<{
    name: string;
    env: string;
    version: string;
    debug: boolean;
    timezone: string;
  }> {
    const response = await this.client.get('/config/app');
    return response.data;
  }

  /**
   * Get scraping configuration
   */
  async getScrapingConfig(): Promise<{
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
  }> {
    const response = await this.client.get('/config/scraping');
    return response.data;
  }

  // ========== Health Check ==========

  /**
   * Check API health
   */
  async healthCheck(): Promise<{ status: string; timestamp: string; version: string }> {
    const response = await this.client.get('/health');
    return response.data;
  }

  /**
   * Check Golang proxy service health
   */
  async getGolangProxyHealth(): Promise<{
    status: 'healthy' | 'unhealthy' | 'unreachable' | 'error';
    service: string;
    version?: string;
    timestamp: string;
    response_time_ms?: number;
    error?: string;
  }> {
    const response = await this.client.get('/health/golang-proxy');
    return response.data;
  }

  /**
   * Check Redis health status
   */
  async getRedisHealth(): Promise<{
    status: 'healthy' | 'unreachable' | 'error';
    service: string;
    version?: string;
    connected_clients?: number;
    used_memory_human?: string;
    response_time_ms?: number;
    timestamp: string;
    error?: string;
  }> {
    const response = await this.client.get('/health/redis');
    return response.data;
  }

  /**
   * Check Queue/Workers health status
   */
  async getQueueHealth(): Promise<{
    status: 'healthy' | 'unhealthy' | 'error';
    service: string;
    horizon_running?: boolean;
    workers?: number;
    processes?: number;
    timestamp: string;
    error?: string;
  }> {
    const response = await this.client.get('/health/queue');
    return response.data;
  }

  /**
   * Get all services health status
   */
  async getAllServicesHealth(): Promise<{
    overall_status: 'healthy' | 'degraded';
    services: Record<string, any>;
    timestamp: string;
  }> {
    const response = await this.client.get('/health/services');
    return response.data;
  }

  /**
   * Get detailed worker statistics
   */
  async getWorkerStats(): Promise<{
    workers: Array<{
      id?: number;
      name?: string;
      status: string;
      cpu?: number | null;
      memory?: number | null;
      command?: string;
      processes?: number;
      balancing?: string;
    }>;
    queues: Array<{
      name: string;
      size: number;
      type: string;
    }>;
    jobs: {
      processed: number;
      failed: number;
      pending: number;
      running: number;
    };
    performance: {
      avg_job_time: number;
      jobs_per_minute: number;
    };
    type: string;
  }> {
    const response = await this.client.get('/health/workers');
    return response.data;
  }
}

// Export singleton instance
export const api = new ApiClient(API_BASE_URL);

// Export the class for testing
export { ApiClient };

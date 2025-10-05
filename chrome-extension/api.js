// API helper class for communicating with the backend

export class API {
  constructor() {
    this.baseUrl = "http://localhost:8000/api/v1";
    this.loadSettings();
  }

  // Load settings from storage
  async loadSettings() {
    return new Promise((resolve) => {
      chrome.storage.sync.get(["apiBaseUrl", "apiKey", "locale"], (result) => {
        if (result.apiBaseUrl) {
          this.baseUrl = result.apiBaseUrl;
        }
        if (result.apiKey) {
          this.apiKey = result.apiKey;
        }
        if (result.locale) {
          this.locale = result.locale;
        } else {
          this.locale = "en";
        }
        resolve();
      });
    });
  }

  // Get headers for API requests
  getHeaders() {
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-locale": this.locale || "en",
    };

    if (this.apiKey) {
      headers["Authorization"] = `Bearer ${this.apiKey}`;
    }

    return headers;
  }

  // Make API request
  async request(endpoint, options = {}) {
    await this.loadSettings();

    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...(options.headers || {}),
      },
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(
          error.message || `HTTP ${response.status}: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("API request failed:", error);
      throw error;
    }
  }

  // Health check (simple)
  async checkHealth() {
    try {
      await this.request("/health/services");
      return true;
    } catch (error) {
      return false;
    }
  }

  // Health check with detailed services
  async checkHealthServices() {
    try {
      const response = await this.request("/health/services");
      return response;
    } catch (error) {
      console.error("Health check failed:", error);
      return null;
    }
  }

  // Get tasks
  async getTasks(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `/tasks?${queryString}` : "/tasks";
    const response = await this.request(endpoint);
    return response.data || [];
  }

  // Get task by ID
  async getTask(id) {
    const response = await this.request(`/tasks/${id}`);
    return response.data;
  }

  // Create task (scraping job)
  async createTask(data) {
    const response = await this.request("/scrape", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.data;
  }

  // Create bulk task with multiple URLs
  async createBulkTask(urls, config = {}) {
    const payload = {
      urls: urls,
      ...config,
    };
    
    const response = await this.request("/scrape", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return response.data;
  }

  // Get products
  async getProducts(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `/products?${queryString}` : "/products";
    const response = await this.request(endpoint);
    return response.data || [];
  }

  // Get statistics
  async getStats() {
    const response = await this.request("/stats");
    return response.data;
  }
}

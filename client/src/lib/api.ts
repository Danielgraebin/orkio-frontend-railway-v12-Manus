/**
 * API Client for ORKIO Backend
 * Handles authentication tokens, error handling, and runtime configuration
 * 
 * CRITICAL: API_BASE must be resolved in this order:
 * 1. window.__ORKIO_API_BASE__ (runtime, injected by /config.js)
 * 2. import.meta.env.VITE_ORKIO_API_BASE (build-time fallback)
 * 3. If empty → throw error (never allow relative paths)
 */

function getApiBase(): string {
  // Priority 1: Runtime config (injected by server via /config.js)
  const runtimeConfig = (globalThis as any).__ORKIO_API_BASE__;
  if (runtimeConfig && typeof runtimeConfig === "string") {
    const trimmed = runtimeConfig.trim();
    if (trimmed && trimmed !== "undefined" && !trimmed.startsWith("%")) {
      return trimmed.replace(/\/$/, "");
    }
  }

  // Priority 2: Build-time environment variable
  const envConfig = import.meta.env.VITE_ORKIO_API_BASE;
  if (envConfig && typeof envConfig === "string") {
    const trimmed = envConfig.trim();
    if (trimmed && trimmed !== "undefined" && !trimmed.startsWith("%")) {
      return trimmed.replace(/\/$/, "");
    }
  }

  // If we reach here, API_BASE is not configured
  return "";
}

export interface ApiError {
  message: string;
  status: number;
}

export class ApiClient {
  private static instance: ApiClient;
  private apiBase: string = "";
  private isConfigured: boolean = false;

  private constructor() {
    this.apiBase = getApiBase();
    this.isConfigured = !!this.apiBase;
  }

  static getInstance(): ApiClient {
    if (!ApiClient.instance) {
      ApiClient.instance = new ApiClient();
    }
    return ApiClient.instance;
  }

  /**
   * Check if API is properly configured
   * Used to block UI if API_BASE is not set
   */
  isReady(): boolean {
    return this.isConfigured;
  }

  /**
   * Get current API base URL
   */
  getBase(): string {
    return this.apiBase;
  }

  /**
   * Reinitialize API base (useful for testing or runtime updates)
   */
  reinitialize(): void {
    this.apiBase = getApiBase();
    this.isConfigured = !!this.apiBase;
  }

  private getHeaders(includeAuth: boolean = true): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (includeAuth) {
      const token = this.getToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    return headers;
  }

  async fetch<T>(
    path: string,
    options: RequestInit & { includeAuth?: boolean } = {}
  ): Promise<T> {
    // CRITICAL: Block if API_BASE is not configured
    if (!this.isConfigured) {
      throw new Error(
        "API não configurada. Defina ORKIO_API_BASE no Railway ou variáveis de ambiente."
      );
    }

    const { includeAuth = true, ...fetchOptions } = options;
    const url = `${this.apiBase}${path}`;

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        headers: this.getHeaders(includeAuth),
      });

      let data: any;
      const contentType = response.headers.get("content-type") || "";

      // Parse response based on content type
      if (contentType.includes("application/json")) {
        try {
          data = await response.json();
        } catch (e) {
          data = { error: "Resposta inválida do servidor" };
        }
      } else {
        // If not JSON, capture as text
        data = await response.text();
      }

      // Handle error responses
      if (!response.ok) {
        const errorMessage =
          (typeof data === "object" && (data?.error || data?.message)) ||
          (typeof data === "string" && data) ||
          `HTTP ${response.status}`;
        
        const error = new Error(errorMessage);
        (error as any).status = response.status;
        throw error;
      }

      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erro desconhecido ao comunicar com o servidor");
    }
  }

  // Token management
  setToken(token: string): void {
    localStorage.setItem("orkio_token", token);
  }

  getToken(): string | null {
    return localStorage.getItem("orkio_token");
  }

  clearToken(): void {
    localStorage.removeItem("orkio_token");
  }

  hasToken(): boolean {
    return !!this.getToken();
  }
}

export const apiClient = ApiClient.getInstance();

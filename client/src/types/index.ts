export interface HealthCheckResponse {
  status: string;
  service: string;
  version: string;
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
  database: {
    connected: boolean;
    host: string;
    databaseName: string;
    readyState: number;
  };
  modules: Record<string, string>;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
  errors?: Array<{ field?: string; message: string }>;
  errorCode?: string;
}

export type Theme = 'light' | 'dark';

import { apiClient } from './apiClient.js';
import { ApiResponse } from '../types/index.js';
import {
  KpiMetrics,
  QueryLogsParams,
  AuditLogsResponse,
  AuditLogItem,
  AuditAction,
} from '../types/analytics.js';

export const analyticsService = {
  /**
   * Admin: Get high-level institutional KPI metrics
   */
  async getKpiMetrics(): Promise<KpiMetrics> {
    const response = await apiClient.get<ApiResponse<KpiMetrics>>('/analytics/kpi');
    return response.data.data!;
  },

  /**
   * Admin: Get paginated system audit logs
   */
  async getAuditLogs(params?: QueryLogsParams): Promise<AuditLogsResponse> {
    const response = await apiClient.get<ApiResponse<AuditLogsResponse>>('/analytics/logs', {
      params,
    });
    return response.data.data!;
  },

  /**
   * Admin: Manually record an audit log entry
   */
  async recordAuditLog(payload: {
    action: AuditAction;
    targetEntity: string;
    targetId?: string;
    metadata?: Record<string, any>;
  }): Promise<AuditLogItem> {
    const response = await apiClient.post<ApiResponse<AuditLogItem>>('/analytics/logs', payload);
    return response.data.data!;
  },
};

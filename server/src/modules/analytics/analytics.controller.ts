import { Request, Response } from 'express';
import { AnalyticsService } from './analytics.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { QueryLogsInput, CreateAuditLogInput } from './analytics.validator.js';

export class AnalyticsController {
  /**
   * GET /api/v1/analytics/kpi
   * Retrieves high-level institutional KPI metrics for administrators
   */
  static async getKpi(req: Request, res: Response): Promise<void> {
    try {
      const universityId = (req as any).user?.universityId;
      if (!universityId) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const metrics = await AnalyticsService.getKpiMetrics(universityId);
      ApiResponse.success(res, 'Institutional KPI metrics retrieved successfully', metrics);
    } catch (error: any) {
      ApiResponse.error(res, error.message || 'Failed to retrieve KPI metrics', 500);
    }
  }

  /**
   * GET /api/v1/analytics/logs
   * Retrieves paginated system audit logs for administrative tracking
   */
  static async getAuditLogs(req: Request, res: Response): Promise<void> {
    try {
      const universityId = (req as any).user?.universityId;
      if (!universityId) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const query = req.query as unknown as QueryLogsInput;
      const logsData = await AnalyticsService.getAuditLogs(universityId, query);
      ApiResponse.success(res, 'System audit logs retrieved successfully', logsData);
    } catch (error: any) {
      ApiResponse.error(res, error.message || 'Failed to retrieve audit logs', 500);
    }
  }

  /**
   * POST /api/v1/analytics/logs
   * Explicitly records an administrative audit log
   */
  static async createAuditLog(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      if (!user?.universityId) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const body = req.body as CreateAuditLogInput;
      const log = await AnalyticsService.recordAuditLog({
        universityId: user.universityId,
        actorId: user.id || user._id,
        action: body.action,
        targetEntity: body.targetEntity,
        targetId: body.targetId,
        metadata: body.metadata,
      });

      if (!log) {
        ApiResponse.error(res, 'Failed to persist audit log entry', 500);
        return;
      }

      ApiResponse.created(res, 'Audit log recorded successfully', log);
    } catch (error: any) {
      ApiResponse.error(res, error.message || 'Failed to record audit log', 500);
    }
  }
}

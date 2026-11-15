import { Router } from 'express';
import { AnalyticsController } from './analytics.controller.js';
import { authenticateToken, requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/requestValidator.js';
import { UserRole } from '../../constants/roles.js';
import { queryLogsSchema, createAuditLogSchema } from './analytics.validator.js';

const router = Router();

// Executive KPI metrics (Admin only)
router.get(
  '/kpi',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  AnalyticsController.getKpi
);

// Paginated audit logs (Admin only)
router.get(
  '/logs',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest({ query: queryLogsSchema }),
  AnalyticsController.getAuditLogs
);

// Explicit audit log record (Admin only)
router.post(
  '/logs',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  validateRequest(createAuditLogSchema),
  AnalyticsController.createAuditLog
);

export default router;

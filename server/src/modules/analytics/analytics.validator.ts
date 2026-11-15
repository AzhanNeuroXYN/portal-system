import { z } from 'zod';
import { AuditAction } from '../../models/AuditLog.js';

export const queryLogsSchema = z.object({
  action: z.nativeEnum(AuditAction).optional(),
  targetEntity: z.string().optional(),
  actorId: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const createAuditLogSchema = z.object({
  action: z.nativeEnum(AuditAction),
  targetEntity: z.string().min(1, 'Target entity is required'),
  targetId: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

export type QueryLogsInput = z.infer<typeof queryLogsSchema>;
export type CreateAuditLogInput = z.infer<typeof createAuditLogSchema>;

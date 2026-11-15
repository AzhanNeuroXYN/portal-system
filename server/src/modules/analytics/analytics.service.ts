import { Types } from 'mongoose';
import { AuditLog, IAuditLog, AuditAction } from '../../models/AuditLog.js';
import { User } from '../../models/User.js';
import { UserRole } from '../../constants/roles.js';
import { Course } from '../../models/Course.js';
import { FeeVoucher, VoucherStatus } from '../../models/FeeVoucher.js';
import { SupportTicket, TicketStatus } from '../../models/SupportTicket.js';
import { FYPProposal } from '../../models/FYPProposal.js';
import { ProjectWorkspace } from '../../models/ProjectWorkspace.js';
import { Department } from '../../models/Department.js';
import { Enrollment, EnrollmentStatus } from '../../models/Enrollment.js';
import { QueryLogsInput } from './analytics.validator.js';

export interface KpiMetricsResponse {
  academics: {
    totalStudents: number;
    totalTeachers: number;
    totalActiveCourses: number;
    totalDepartments: number;
    totalEnrollments: number;
  };
  financials: {
    totalFeesBilled: number;
    totalFeesPaid: number;
    totalPendingFees: number;
    collectionRate: number;
    totalVouchers: number;
    paidVouchers: number;
    unpaidVouchers: number;
    overdueVouchers: number;
  };
  support: {
    activeTickets: number;
    totalTickets: number;
    resolvedTickets: number;
    resolutionRate: number;
  };
  researchAndFyp: {
    totalProposals: number;
    activeWorkspaces: number;
    completedWorkspaces: number;
  };
  system: {
    totalAuditLogs: number;
  };
}

export class AnalyticsService {
  /**
   * Safely record an audit log event without interrupting user operations.
   */
  static async recordAuditLog(payload: {
    universityId: string | Types.ObjectId;
    actorId: string | Types.ObjectId;
    action: AuditAction;
    targetEntity: string;
    targetId?: string | Types.ObjectId;
    metadata?: Record<string, any>;
  }): Promise<IAuditLog | null> {
    try {
      const log = await AuditLog.create({
        universityId: new Types.ObjectId(payload.universityId),
        actorId: new Types.ObjectId(payload.actorId),
        action: payload.action,
        targetEntity: payload.targetEntity,
        targetId: payload.targetId ? new Types.ObjectId(payload.targetId) : undefined,
        metadata: payload.metadata || {},
      });
      return log;
    } catch (err) {
      console.error('[AuditLog] Failed to record audit log:', err);
      return null;
    }
  }

  /**
   * Aggregates key system metrics for the executive admin dashboard.
   */
  static async getKpiMetrics(universityId: string): Promise<KpiMetricsResponse> {
    const uId = new Types.ObjectId(universityId);

    const [
      totalStudents,
      totalTeachers,
      totalActiveCourses,
      totalDepartments,
      totalEnrollments,
      allVouchers,
      activeTickets,
      resolvedTickets,
      totalTickets,
      totalProposals,
      activeWorkspaces,
      completedWorkspaces,
      totalAuditLogs,
    ] = await Promise.all([
      User.countDocuments({ universityId: uId, role: UserRole.STUDENT }),
      User.countDocuments({ universityId: uId, role: UserRole.TEACHER }),
      Course.countDocuments({ universityId: uId, isActive: true }),
      Department.countDocuments({ universityId: uId }),
      Enrollment.countDocuments({ universityId: uId, status: EnrollmentStatus.ENROLLED }),
      FeeVoucher.find({ universityId: uId }).select('totalAmount paidAmount status'),
      SupportTicket.countDocuments({
        universityId: uId,
        status: { $in: [TicketStatus.OPEN, TicketStatus.IN_PROGRESS] },
      }),
      SupportTicket.countDocuments({
        universityId: uId,
        status: { $in: [TicketStatus.RESOLVED, TicketStatus.CLOSED] },
      }),
      SupportTicket.countDocuments({ universityId: uId }),
      FYPProposal.countDocuments({ universityId: uId }),
      ProjectWorkspace.countDocuments({ universityId: uId, status: 'IN_PROGRESS' }),
      ProjectWorkspace.countDocuments({ universityId: uId, status: 'COMPLETED' }),
      AuditLog.countDocuments({ universityId: uId }),
    ]);

    let totalFeesBilled = 0;
    let totalFeesPaid = 0;
    let paidVouchers = 0;
    let unpaidVouchers = 0;
    let overdueVouchers = 0;

    for (const v of allVouchers) {
      totalFeesBilled += v.totalAmount;
      if (v.status === VoucherStatus.PAID) {
        totalFeesPaid += v.paidAmount ?? v.totalAmount;
        paidVouchers++;
      } else if (v.status === VoucherStatus.OVERDUE) {
        overdueVouchers++;
      } else {
        unpaidVouchers++;
      }
    }

    const totalPendingFees = Math.max(0, totalFeesBilled - totalFeesPaid);
    const collectionRate =
      totalFeesBilled > 0 ? Number(((totalFeesPaid / totalFeesBilled) * 100).toFixed(1)) : 0;
    const resolutionRate =
      totalTickets > 0 ? Number(((resolvedTickets / totalTickets) * 100).toFixed(1)) : 0;

    return {
      academics: {
        totalStudents,
        totalTeachers,
        totalActiveCourses,
        totalDepartments,
        totalEnrollments,
      },
      financials: {
        totalFeesBilled,
        totalFeesPaid,
        totalPendingFees,
        collectionRate,
        totalVouchers: allVouchers.length,
        paidVouchers,
        unpaidVouchers,
        overdueVouchers,
      },
      support: {
        activeTickets,
        totalTickets,
        resolvedTickets,
        resolutionRate,
      },
      researchAndFyp: {
        totalProposals,
        activeWorkspaces,
        completedWorkspaces,
      },
      system: {
        totalAuditLogs,
      },
    };
  }

  /**
   * Fetches paginated audit logs for institutional auditing and compliance.
   */
  static async getAuditLogs(
    universityId: string,
    query: QueryLogsInput
  ): Promise<{
    logs: IAuditLog[];
    total: number;
    page: number;
    totalPages: number;
    limit: number;
  }> {
    const uId = new Types.ObjectId(universityId);
    const filter: any = { universityId: uId };

    if (query.action) {
      filter.action = query.action;
    }
    if (query.targetEntity) {
      filter.targetEntity = new RegExp(`^${query.targetEntity}$`, 'i');
    }
    if (query.actorId) {
      filter.actorId = new Types.ObjectId(query.actorId);
    }
    if (query.startDate || query.endDate) {
      filter.createdAt = {};
      if (query.startDate) filter.createdAt.$gte = new Date(query.startDate);
      if (query.endDate) filter.createdAt.$lte = new Date(query.endDate);
    }
    if (query.search) {
      const searchRegex = new RegExp(query.search, 'i');
      filter.$or = [
        { targetEntity: searchRegex },
        { 'metadata.details': searchRegex },
        { 'metadata.name': searchRegex },
        { 'metadata.code': searchRegex },
      ];
    }

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('actorId', 'firstName lastName email role identifier')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      AuditLog.countDocuments(filter),
    ]);

    return {
      logs,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
      limit,
    };
  }
}

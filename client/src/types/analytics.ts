export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  LOGIN = 'LOGIN',
  SYSTEM_ACTION = 'SYSTEM_ACTION',
}

export interface AuditActor {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'STUDENT' | 'TEACHER' | 'ADMIN';
  identifier?: string;
}

export interface AuditLogItem {
  _id: string;
  universityId: string;
  actorId: AuditActor | string;
  action: AuditAction;
  targetEntity: string;
  targetId?: string;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface KpiMetrics {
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

export interface QueryLogsParams {
  action?: AuditAction;
  targetEntity?: string;
  actorId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface AuditLogsResponse {
  logs: AuditLogItem[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
}

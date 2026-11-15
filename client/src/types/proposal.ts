export type ProposalStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'WITHDRAWN'
  | 'COMPLETED';

export interface IAIAnalysis {
  summary: string;
  keywords: string[];
  matchingScore: number;
  matchingExplanation: string;
  analyzedAt: string;
  provider: string;
}

export interface IFYPProposal {
  id: string;
  studentId: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    identifier?: string;
  };
  targetTeacherId: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    identifier?: string;
  };
  universityId: string;
  departmentId?: {
    id: string;
    name: string;
    code: string;
  };
  programId?: {
    id: string;
    name: string;
    code: string;
  };
  academicSemesterId?: string;
  title: string;
  abstract: string;
  objectives: string;
  methodology: string;
  status: ProposalStatus;
  rejectionReason?: string;
  aiAnalysis: IAIAnalysis;
  reviewedAt?: string;
  reviewedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubmitProposalInput {
  targetTeacherId: string;
  departmentId?: string;
  programId?: string;
  academicSemesterId?: string;
  title: string;
  abstract: string;
  objectives: string;
  methodology: string;
}

export interface ReviewProposalInput {
  decision: 'ACCEPT' | 'REJECT';
  rejectionReason?: string;
}

export interface ProposalQueryInput {
  page?: number;
  limit?: number;
  status?: ProposalStatus;
  departmentId?: string;
  programId?: string;
  targetTeacherId?: string;
  search?: string;
}

export interface SupervisorStats {
  currentLoad: number;
  maxCapacity: number;
  isAvailable: boolean;
}

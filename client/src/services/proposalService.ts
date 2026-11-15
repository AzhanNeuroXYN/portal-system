import { apiClient } from './apiClient.js';
import {
  IFYPProposal,
  SubmitProposalInput,
  ReviewProposalInput,
  ProposalQueryInput,
  SupervisorStats,
} from '../types/proposal.js';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const proposalService = {
  /**
   * Submit a new FYP proposal
   */
  submitProposal: async (payload: SubmitProposalInput): Promise<IFYPProposal> => {
    const res = await apiClient.post<ApiResponse<{ proposal: IFYPProposal }>>('/proposals', payload);
    return res.data.data!.proposal;
  },

  /**
   * Get all proposals submitted by current student
   */
  getMyProposals: async (): Promise<IFYPProposal[]> => {
    const res = await apiClient.get<ApiResponse<{ proposals: IFYPProposal[] }>>('/proposals/me');
    return res.data.data?.proposals || [];
  },

  /**
   * Get all proposals received by current teacher
   */
  getReceivedProposals: async (
    params?: ProposalQueryInput
  ): Promise<{
    proposals: IFYPProposal[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    supervisorStats: SupervisorStats | null;
  }> => {
    const res = await apiClient.get<
      ApiResponse<{
        proposals: IFYPProposal[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        supervisorStats: SupervisorStats | null;
      }>
    >('/proposals/received', { params });
    return (
      res.data.data || {
        proposals: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 1,
        supervisorStats: null,
      }
    );
  },

  /**
   * Review proposal (ACCEPT or REJECT)
   */
  reviewProposal: async (proposalId: string, payload: ReviewProposalInput): Promise<IFYPProposal> => {
    const res = await apiClient.patch<ApiResponse<{ proposal: IFYPProposal }>>(
      `/proposals/${proposalId}/review`,
      payload
    );
    return res.data.data!.proposal;
  },

  /**
   * Withdraw student's own pending proposal
   */
  withdrawProposal: async (proposalId: string): Promise<IFYPProposal> => {
    const res = await apiClient.patch<ApiResponse<{ proposal: IFYPProposal }>>(
      `/proposals/${proposalId}/withdraw`
    );
    return res.data.data!.proposal;
  },

  /**
   * Complete proposal (Admin or assigned Teacher)
   */
  completeProposal: async (proposalId: string): Promise<IFYPProposal> => {
    const res = await apiClient.patch<ApiResponse<{ proposal: IFYPProposal }>>(
      `/proposals/${proposalId}/complete`
    );
    return res.data.data!.proposal;
  },

  /**
   * Admin view university-wide proposals
   */
  getAdminProposals: async (
    params?: ProposalQueryInput
  ): Promise<{
    proposals: IFYPProposal[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> => {
    const res = await apiClient.get<
      ApiResponse<{
        proposals: IFYPProposal[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      }>
    >('/proposals/admin', { params });
    return (
      res.data.data || {
        proposals: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 1,
      }
    );
  },

  /**
   * Get single proposal by ID
   */
  getProposalById: async (proposalId: string): Promise<IFYPProposal> => {
    const res = await apiClient.get<ApiResponse<{ proposal: IFYPProposal }>>(`/proposals/${proposalId}`);
    return res.data.data!.proposal;
  },
};

import { apiClient } from './apiClient.js';
import {
  IProjectWorkspace,
  IMilestone,
  IMeeting,
  WorkspaceStatus,
  CreateMilestoneInput,
  SubmitMilestoneInput,
  ReviewMilestoneInput,
  CreateMeetingInput,
  UpdateMeetingInput,
  MilestoneStats,
} from '../types/workspace.js';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

export const workspaceService = {
  // --- Workspaces ---

  getMyStudentWorkspace: async (): Promise<{
    workspace: IProjectWorkspace | null;
    milestoneStats: MilestoneStats | null;
    upcomingMeeting: IMeeting | null;
  }> => {
    const res = await apiClient.get<
      ApiResponse<{
        workspace: IProjectWorkspace | null;
        milestoneStats: MilestoneStats | null;
        upcomingMeeting: IMeeting | null;
      }>
    >('/workspaces/my');
    return res.data.data || { workspace: null, milestoneStats: null, upcomingMeeting: null };
  },

  getSupervisorWorkspaces: async (): Promise<
    Array<{
      workspace: IProjectWorkspace;
      stats: {
        totalMilestones: number;
        approvedMilestones: number;
        submittedAwaitingReview: number;
        progressPercentage: number;
      };
      nextMeeting: IMeeting | null;
    }>
  > => {
    const res = await apiClient.get<
      ApiResponse<{
        workspaces: Array<{
          workspace: IProjectWorkspace;
          stats: {
            totalMilestones: number;
            approvedMilestones: number;
            submittedAwaitingReview: number;
            progressPercentage: number;
          };
          nextMeeting: IMeeting | null;
        }>;
      }>
    >('/workspaces/supervisor');
    return res.data.data?.workspaces || [];
  },

  getWorkspaceById: async (id: string): Promise<IProjectWorkspace> => {
    const res = await apiClient.get<ApiResponse<{ workspace: IProjectWorkspace }>>(`/workspaces/${id}`);
    return res.data.data!.workspace;
  },

  updateWorkspaceStatus: async (id: string, status: WorkspaceStatus): Promise<IProjectWorkspace> => {
    const res = await apiClient.patch<ApiResponse<{ workspace: IProjectWorkspace }>>(
      `/workspaces/${id}/status`,
      { status }
    );
    return res.data.data!.workspace;
  },

  // --- Milestones ---

  getWorkspaceMilestones: async (workspaceId: string): Promise<IMilestone[]> => {
    const res = await apiClient.get<ApiResponse<{ milestones: IMilestone[] }>>(
      `/workspaces/${workspaceId}/milestones`
    );
    return res.data.data?.milestones || [];
  },

  createMilestone: async (
    workspaceId: string,
    payload: CreateMilestoneInput
  ): Promise<IMilestone> => {
    const res = await apiClient.post<ApiResponse<{ milestone: IMilestone }>>(
      `/workspaces/${workspaceId}/milestones`,
      payload
    );
    return res.data.data!.milestone;
  },

  submitMilestone: async (id: string, payload: SubmitMilestoneInput): Promise<IMilestone> => {
    const res = await apiClient.patch<ApiResponse<{ milestone: IMilestone }>>(
      `/workspaces/milestones/${id}/submit`,
      payload
    );
    return res.data.data!.milestone;
  },

  reviewMilestone: async (id: string, payload: ReviewMilestoneInput): Promise<IMilestone> => {
    const res = await apiClient.patch<ApiResponse<{ milestone: IMilestone }>>(
      `/workspaces/milestones/${id}/review`,
      payload
    );
    return res.data.data!.milestone;
  },

  // --- Meetings ---

  getWorkspaceMeetings: async (workspaceId: string): Promise<IMeeting[]> => {
    const res = await apiClient.get<ApiResponse<{ meetings: IMeeting[] }>>(
      `/workspaces/${workspaceId}/meetings`
    );
    return res.data.data?.meetings || [];
  },

  scheduleMeeting: async (workspaceId: string, payload: CreateMeetingInput): Promise<IMeeting> => {
    const res = await apiClient.post<ApiResponse<{ meeting: IMeeting }>>(
      `/workspaces/${workspaceId}/meetings`,
      payload
    );
    return res.data.data!.meeting;
  },

  getMyMeetings: async (): Promise<IMeeting[]> => {
    const res = await apiClient.get<ApiResponse<{ meetings: IMeeting[] }>>('/workspaces/meetings/my');
    return res.data.data?.meetings || [];
  },

  updateMeeting: async (id: string, payload: UpdateMeetingInput): Promise<IMeeting> => {
    const res = await apiClient.patch<ApiResponse<{ meeting: IMeeting }>>(
      `/workspaces/meetings/${id}`,
      payload
    );
    return res.data.data!.meeting;
  },
};

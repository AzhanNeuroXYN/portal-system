import { apiClient } from './apiClient.js';
import {
  TeacherProfile,
  ResearchExpertise,
  ResearchPublication,
  ResearchProject,
  SupervisorProfile,
  VerificationStatus,
  ProjectStatus,
} from '../types/faculty.js';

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

export const facultyService = {
  // --- Teacher Profile ---
  getMyTeacherProfile: async (): Promise<{
    profile: TeacherProfile | null;
    supervisor: SupervisorProfile | null;
    expertiseCount: number;
    publicationsCount: number;
    projectsCount: number;
  }> => {
    const res = await apiClient.get<ApiResponse<{
      profile: TeacherProfile | null;
      supervisor: SupervisorProfile | null;
      expertiseCount: number;
      publicationsCount: number;
      projectsCount: number;
    }>>('/teacher-profiles/me');

    return res.data.data || {
      profile: null,
      supervisor: null,
      expertiseCount: 0,
      publicationsCount: 0,
      projectsCount: 0,
    };
  },

  createTeacherProfile: async (data: Partial<TeacherProfile>): Promise<TeacherProfile> => {
    const res = await apiClient.post<ApiResponse<{ profile: TeacherProfile }>>(
      '/teacher-profiles/me',
      data
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to create teacher profile');
    return res.data.data.profile;
  },

  updateTeacherProfile: async (data: Partial<TeacherProfile>): Promise<TeacherProfile> => {
    const res = await apiClient.patch<ApiResponse<{ profile: TeacherProfile }>>(
      '/teacher-profiles/me',
      data
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to update teacher profile');
    return res.data.data.profile;
  },

  getTeacherProfileById: async (id: string): Promise<any> => {
    const res = await apiClient.get<ApiResponse<{ profile: any }>>(`/teacher-profiles/${id}`);
    if (!res.data.data) throw new Error(res.data.message || 'Teacher profile not found');
    return res.data.data.profile;
  },

  listTeacherProfiles: async (params?: {
    departmentId?: string;
    verificationStatus?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ profiles: TeacherProfile[]; meta: any }> => {
    const res = await apiClient.get<ApiResponse<{ profiles: TeacherProfile[] }>>(
      '/teacher-profiles',
      { params }
    );
    return {
      profiles: res.data.data?.profiles || [],
      meta: res.data.meta,
    };
  },

  adminVerifyTeacherProfile: async (
    id: string,
    data: { verificationStatus: VerificationStatus; verificationNotes?: string }
  ): Promise<TeacherProfile> => {
    const res = await apiClient.patch<ApiResponse<{ profile: TeacherProfile }>>(
      `/teacher-profiles/${id}/verify`,
      data
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to verify profile');
    return res.data.data.profile;
  },

  // --- Research Expertise ---
  getMyExpertise: async (): Promise<ResearchExpertise[]> => {
    const res = await apiClient.get<ApiResponse<{ items: ResearchExpertise[] }>>(
      '/research-expertise/me'
    );
    return res.data.data?.items || [];
  },

  addExpertise: async (data: {
    expertiseName: string;
    category: string;
    description?: string;
    proficiencyLevel?: string;
    researchKeywords?: string[];
  }): Promise<ResearchExpertise> => {
    const res = await apiClient.post<ApiResponse<{ expertise: ResearchExpertise }>>(
      '/research-expertise',
      data
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to add expertise');
    return res.data.data.expertise;
  },

  updateExpertise: async (
    id: string,
    data: Partial<ResearchExpertise>
  ): Promise<ResearchExpertise> => {
    const res = await apiClient.patch<ApiResponse<{ expertise: ResearchExpertise }>>(
      `/research-expertise/${id}`,
      data
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to update expertise');
    return res.data.data.expertise;
  },

  deleteExpertise: async (id: string): Promise<void> => {
    await apiClient.delete(`/research-expertise/${id}`);
  },

  listExpertise: async (params?: {
    category?: string;
    search?: string;
  }): Promise<ResearchExpertise[]> => {
    const res = await apiClient.get<ApiResponse<{ items: ResearchExpertise[] }>>(
      '/research-expertise',
      { params }
    );
    return res.data.data?.items || [];
  },

  // --- Research Publications ---
  getMyPublications: async (): Promise<ResearchPublication[]> => {
    const res = await apiClient.get<ApiResponse<{ publications: ResearchPublication[] }>>(
      '/research-publications/me'
    );
    return res.data.data?.publications || [];
  },

  createPublication: async (data: Partial<ResearchPublication>): Promise<ResearchPublication> => {
    const res = await apiClient.post<ApiResponse<{ publication: ResearchPublication }>>(
      '/research-publications',
      data
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to add publication');
    return res.data.data.publication;
  },

  updatePublication: async (
    id: string,
    data: Partial<ResearchPublication>
  ): Promise<ResearchPublication> => {
    const res = await apiClient.patch<ApiResponse<{ publication: ResearchPublication }>>(
      `/research-publications/${id}`,
      data
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to update publication');
    return res.data.data.publication;
  },

  submitPublicationForReview: async (id: string): Promise<ResearchPublication> => {
    const res = await apiClient.patch<ApiResponse<{ publication: ResearchPublication }>>(
      `/research-publications/${id}/submit`
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to submit publication');
    return res.data.data.publication;
  },

  adminVerifyPublication: async (
    id: string,
    data: { verificationStatus: VerificationStatus; verificationNotes?: string }
  ): Promise<ResearchPublication> => {
    const res = await apiClient.patch<ApiResponse<{ publication: ResearchPublication }>>(
      `/research-publications/${id}/verify`,
      data
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to verify publication');
    return res.data.data.publication;
  },

  deletePublication: async (id: string): Promise<void> => {
    await apiClient.delete(`/research-publications/${id}`);
  },

  listPublications: async (params?: {
    teacherProfileId?: string;
    publicationType?: string;
    verificationStatus?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ publications: ResearchPublication[]; meta: any }> => {
    const res = await apiClient.get<ApiResponse<{ publications: ResearchPublication[] }>>(
      '/research-publications',
      { params }
    );
    return {
      publications: res.data.data?.publications || [],
      meta: res.data.meta,
    };
  },

  // --- Research Projects ---
  getMyProjects: async (): Promise<ResearchProject[]> => {
    const res = await apiClient.get<ApiResponse<{ projects: ResearchProject[] }>>(
      '/research-projects/me'
    );
    return res.data.data?.projects || [];
  },

  createProject: async (data: Partial<ResearchProject>): Promise<ResearchProject> => {
    const res = await apiClient.post<ApiResponse<{ project: ResearchProject }>>(
      '/research-projects',
      data
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to create research project');
    return res.data.data.project;
  },

  updateProject: async (
    id: string,
    data: Partial<ResearchProject>
  ): Promise<ResearchProject> => {
    const res = await apiClient.patch<ApiResponse<{ project: ResearchProject }>>(
      `/research-projects/${id}`,
      data
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to update research project');
    return res.data.data.project;
  },

  updateProjectStatus: async (
    id: string,
    status: ProjectStatus
  ): Promise<ResearchProject> => {
    const res = await apiClient.patch<ApiResponse<{ project: ResearchProject }>>(
      `/research-projects/${id}/status`,
      { status }
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to update project status');
    return res.data.data.project;
  },

  adminVerifyProject: async (
    id: string,
    data: { verificationStatus: VerificationStatus; verificationNotes?: string }
  ): Promise<ResearchProject> => {
    const res = await apiClient.patch<ApiResponse<{ project: ResearchProject }>>(
      `/research-projects/${id}/verify`,
      data
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to verify project');
    return res.data.data.project;
  },

  deleteProject: async (id: string): Promise<void> => {
    await apiClient.delete(`/research-projects/${id}`);
  },

  listProjects: async (params?: {
    teacherProfileId?: string;
    status?: string;
    verificationStatus?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ projects: ResearchProject[]; meta: any }> => {
    const res = await apiClient.get<ApiResponse<{ projects: ResearchProject[] }>>(
      '/research-projects',
      { params }
    );
    return {
      projects: res.data.data?.projects || [],
      meta: res.data.meta,
    };
  },

  // --- Supervisor Directory ---
  getMySupervisorProfile: async (): Promise<SupervisorProfile> => {
    const res = await apiClient.get<ApiResponse<{ supervisor: SupervisorProfile }>>(
      '/supervisors/me/availability'
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to get supervisor profile');
    return res.data.data.supervisor;
  },

  updateSupervisorAvailability: async (data: {
    isAvailableForSupervision?: boolean;
    eligibleDegreeLevels?: string[];
    supervisionAreas?: string[];
    maximumSupervisionCapacity?: number;
    preferredResearchTopics?: string[];
  }): Promise<SupervisorProfile> => {
    const res = await apiClient.patch<ApiResponse<{ supervisor: SupervisorProfile }>>(
      '/supervisors/me/availability',
      data
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to update supervisor settings');
    return res.data.data.supervisor;
  },

  getSupervisorDetails: async (id: string): Promise<any> => {
    const res = await apiClient.get<ApiResponse<{ supervisor: any }>>(`/supervisors/${id}`);
    if (!res.data.data) throw new Error(res.data.message || 'Supervisor not found');
    return res.data.data.supervisor;
  },

  listSupervisors: async (params?: {
    departmentId?: string;
    degreeLevel?: string;
    isAvailable?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ supervisors: SupervisorProfile[]; meta: any }> => {
    const res = await apiClient.get<ApiResponse<{ supervisors: SupervisorProfile[] }>>(
      '/supervisors',
      { params }
    );
    return {
      supervisors: res.data.data?.supervisors || [],
      meta: res.data.meta,
    };
  },

  adminVerifySupervisor: async (
    id: string,
    data: {
      supervisorStatus?: VerificationStatus;
      isActive?: boolean;
      verificationNotes?: string;
    }
  ): Promise<SupervisorProfile> => {
    const res = await apiClient.patch<ApiResponse<{ supervisor: SupervisorProfile }>>(
      `/supervisors/${id}/verification`,
      data
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to verify supervisor');
    return res.data.data.supervisor;
  },
};

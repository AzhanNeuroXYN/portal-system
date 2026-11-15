import { apiClient } from './apiClient.js';
import { ApiResponse } from '../types/index.js';
import {
  IAlumniProfile,
  IJobPosting,
  UpsertAlumniProfilePayload,
  CreateJobPostingPayload,
  QueryAlumniParams,
  QueryJobsParams,
  AlumniListResponse,
  JobsListResponse,
} from '../types/alumni.js';

export const alumniService = {
  // --- Alumni Profiles ---
  async listAlumni(params?: QueryAlumniParams): Promise<AlumniListResponse> {
    const response = await apiClient.get<ApiResponse<AlumniListResponse>>('/alumni', {
      params,
    });
    return response.data.data!;
  },

  async getMyProfile(): Promise<IAlumniProfile | null> {
    const response = await apiClient.get<ApiResponse<{ profile: IAlumniProfile | null }>>('/alumni/my');
    return response.data.data!.profile;
  },

  async upsertProfile(payload: UpsertAlumniProfilePayload): Promise<IAlumniProfile> {
    const response = await apiClient.post<ApiResponse<{ profile: IAlumniProfile }>>('/alumni/profile', payload);
    return response.data.data!.profile;
  },

  async getAlumniById(id: string): Promise<IAlumniProfile> {
    const response = await apiClient.get<ApiResponse<{ profile: IAlumniProfile }>>(`/alumni/${id}`);
    return response.data.data!.profile;
  },

  // --- Job Postings ---
  async listJobs(params?: QueryJobsParams): Promise<JobsListResponse> {
    const response = await apiClient.get<ApiResponse<JobsListResponse>>('/jobs', {
      params,
    });
    return response.data.data!;
  },

  async getJobById(id: string): Promise<IJobPosting> {
    const response = await apiClient.get<ApiResponse<{ job: IJobPosting }>>(`/jobs/${id}`);
    return response.data.data!.job;
  },

  async createJob(payload: CreateJobPostingPayload): Promise<IJobPosting> {
    const response = await apiClient.post<ApiResponse<{ job: IJobPosting }>>('/jobs', payload);
    return response.data.data!.job;
  },

  async closeJob(id: string): Promise<IJobPosting> {
    const response = await apiClient.patch<ApiResponse<{ job: IJobPosting }>>(`/jobs/${id}/close`);
    return response.data.data!.job;
  },

  async deleteJob(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/jobs/${id}`);
  },
};

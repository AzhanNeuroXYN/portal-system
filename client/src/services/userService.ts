import { apiClient } from './apiClient.js';
import { User } from '../types/auth.js';
import { ApiResponse } from '../types/index.js';

export interface UserQueryFilters {
  isApproved?: boolean | string;
  role?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface UserListResponse {
  users: User[];
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const userService = {
  listUsers: async (filters?: UserQueryFilters): Promise<UserListResponse> => {
    const res = await apiClient.get<ApiResponse<{ users: User[] }>>('/users', {
      params: filters,
    });
    return {
      users: res.data.data?.users || [],
      meta: res.data.meta as any,
    };
  },

  getUserById: async (id: string): Promise<User> => {
    const res = await apiClient.get<ApiResponse<{ user: User }>>(`/users/${id}`);
    if (!res.data.data?.user) {
      throw new Error(res.data.message || 'User not found');
    }
    return res.data.data.user;
  },

  approveUser: async (id: string): Promise<User> => {
    const res = await apiClient.patch<ApiResponse<{ user: User }>>(`/users/${id}/approve`);
    if (!res.data.data?.user) {
      throw new Error(res.data.message || 'Failed to approve user');
    }
    return res.data.data.user;
  },
};

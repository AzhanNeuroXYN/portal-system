import { apiClient } from './apiClient.js';
import {
  UniversityDetails,
  UniversityOrgStats,
  Department,
  Program,
  AcademicSemester,
  DegreeLevel,
  SemesterStatus,
} from '../types/organization.js';
import { ApiResponse } from '../types/index.js';

export const organizationService = {
  // --- University Profile & Live Stats ---
  getUniversityMe: async (): Promise<{
    university: UniversityDetails;
    stats: UniversityOrgStats;
  }> => {
    const res = await apiClient.get<
      ApiResponse<{ university: UniversityDetails; stats: UniversityOrgStats }>
    >('/university/me');
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to fetch university profile');
    }
    return res.data.data;
  },

  updateUniversityMe: async (
    data: Partial<UniversityDetails>
  ): Promise<UniversityDetails> => {
    const res = await apiClient.patch<ApiResponse<{ university: UniversityDetails }>>(
      '/university/me',
      data
    );
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to update university profile');
    }
    return res.data.data.university;
  },

  // --- Departments ---
  getDepartments: async (params?: {
    search?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ departments: Department[]; meta: any }> => {
    const res = await apiClient.get<ApiResponse<{ departments: Department[] }>>(
      '/departments',
      { params }
    );
    return {
      departments: res.data.data?.departments || [],
      meta: res.data.meta,
    };
  },

  createDepartment: async (data: {
    name: string;
    code: string;
    description?: string;
    headOfDepartment?: string;
    isActive?: boolean;
  }): Promise<Department> => {
    const res = await apiClient.post<ApiResponse<{ department: Department }>>(
      '/departments',
      data
    );
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to create department');
    }
    return res.data.data.department;
  },

  updateDepartment: async (
    id: string,
    data: Partial<Department>
  ): Promise<Department> => {
    const res = await apiClient.patch<ApiResponse<{ department: Department }>>(
      `/departments/${id}`,
      data
    );
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to update department');
    }
    return res.data.data.department;
  },

  toggleDepartmentStatus: async (
    id: string,
    isActive: boolean
  ): Promise<Department> => {
    const res = await apiClient.patch<ApiResponse<{ department: Department }>>(
      `/departments/${id}/status`,
      { isActive }
    );
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to toggle department status');
    }
    return res.data.data.department;
  },

  // --- Degree Programs ---
  getPrograms: async (params?: {
    departmentId?: string;
    degreeLevel?: DegreeLevel;
    isActive?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ programs: Program[]; meta: any }> => {
    const res = await apiClient.get<ApiResponse<{ programs: Program[] }>>(
      '/programs',
      { params }
    );
    return {
      programs: res.data.data?.programs || [],
      meta: res.data.meta,
    };
  },

  createProgram: async (data: {
    departmentId: string;
    name: string;
    code: string;
    degreeLevel: DegreeLevel;
    durationYears: number;
    totalSemesters: number;
    totalCreditHours: number;
    description?: string;
    isActive?: boolean;
  }): Promise<Program> => {
    const res = await apiClient.post<ApiResponse<{ program: Program }>>(
      '/programs',
      data
    );
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to create degree program');
    }
    return res.data.data.program;
  },

  updateProgram: async (
    id: string,
    data: Partial<Omit<Program, 'departmentId'>> & { departmentId?: string }
  ): Promise<Program> => {
    const res = await apiClient.patch<ApiResponse<{ program: Program }>>(
      `/programs/${id}`,
      data
    );
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to update degree program');
    }
    return res.data.data.program;
  },

  toggleProgramStatus: async (id: string, isActive: boolean): Promise<Program> => {
    const res = await apiClient.patch<ApiResponse<{ program: Program }>>(
      `/programs/${id}/status`,
      { isActive }
    );
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to toggle program status');
    }
    return res.data.data.program;
  },

  // --- Academic Semesters ---
  getSemesters: async (params?: {
    academicYear?: string;
    status?: SemesterStatus;
    isActive?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ semesters: AcademicSemester[]; meta: any }> => {
    const res = await apiClient.get<ApiResponse<{ semesters: AcademicSemester[] }>>(
      '/academic-semesters',
      { params }
    );
    return {
      semesters: res.data.data?.semesters || [],
      meta: res.data.meta,
    };
  },

  createSemester: async (data: {
    name: string;
    academicYear: string;
    semesterNumber?: number;
    startDate: string;
    endDate: string;
    registrationStartDate?: string;
    registrationEndDate?: string;
    status?: SemesterStatus;
    isActive?: boolean;
  }): Promise<AcademicSemester> => {
    const res = await apiClient.post<ApiResponse<{ semester: AcademicSemester }>>(
      '/academic-semesters',
      data
    );
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to create academic semester');
    }
    return res.data.data.semester;
  },

  updateSemester: async (
    id: string,
    data: Partial<AcademicSemester>
  ): Promise<AcademicSemester> => {
    const res = await apiClient.patch<ApiResponse<{ semester: AcademicSemester }>>(
      `/academic-semesters/${id}`,
      data
    );
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to update academic semester');
    }
    return res.data.data.semester;
  },

  updateSemesterStatus: async (
    id: string,
    status: SemesterStatus,
    isActive?: boolean
  ): Promise<AcademicSemester> => {
    const res = await apiClient.patch<ApiResponse<{ semester: AcademicSemester }>>(
      `/academic-semesters/${id}/status`,
      { status, isActive }
    );
    if (!res.data.data) {
      throw new Error(res.data.message || 'Failed to update semester status');
    }
    return res.data.data.semester;
  },
};

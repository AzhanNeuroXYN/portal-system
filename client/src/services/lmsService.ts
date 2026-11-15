import { apiClient } from './apiClient.js';
import { ApiResponse } from '../types/index.js';
import {
  ICourse,
  IEnrollment,
  ICourseMaterial,
  CreateCoursePayload,
  UpdateCoursePayload,
  CreateEnrollmentPayload,
  CreateMaterialPayload,
  UpdateMaterialPayload,
  EnrollmentStatus,
} from '../types/lms.js';

export const lmsService = {
  // --- Courses ---
  async listCourses(params?: {
    departmentId?: string;
    programId?: string;
    assignedTeacherId?: string;
    isActive?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ courses: ICourse[]; pagination: { total: number; page: number; limit: number; totalPages: number } }> {
    const response = await apiClient.get<
      ApiResponse<{ courses: ICourse[]; pagination: { total: number; page: number; limit: number; totalPages: number } }>
    >('/courses', { params });
    return response.data.data!;
  },

  async getAssignedCourses(): Promise<ICourse[]> {
    const response = await apiClient.get<ApiResponse<{ courses: ICourse[] }>>('/courses/assigned');
    return response.data.data!.courses;
  },

  async getCourseById(courseId: string): Promise<ICourse> {
    const response = await apiClient.get<ApiResponse<{ course: ICourse }>>(`/courses/${courseId}`);
    return response.data.data!.course;
  },

  async createCourse(payload: CreateCoursePayload): Promise<ICourse> {
    const response = await apiClient.post<ApiResponse<{ course: ICourse }>>('/courses', payload);
    return response.data.data!.course;
  },

  async updateCourse(courseId: string, payload: UpdateCoursePayload): Promise<ICourse> {
    const response = await apiClient.patch<ApiResponse<{ course: ICourse }>>(`/courses/${courseId}`, payload);
    return response.data.data!.course;
  },

  async deleteCourse(courseId: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/courses/${courseId}`);
  },

  // --- Enrollments ---
  async enroll(payload: CreateEnrollmentPayload): Promise<IEnrollment> {
    const response = await apiClient.post<ApiResponse<{ enrollment: IEnrollment }>>('/enrollments', payload);
    return response.data.data!.enrollment;
  },

  async getMyEnrollments(): Promise<IEnrollment[]> {
    const response = await apiClient.get<ApiResponse<{ enrollments: IEnrollment[] }>>('/enrollments/my');
    return response.data.data!.enrollments;
  },

  async getCourseEnrollments(courseId: string): Promise<{
    course: ICourse;
    enrollments: IEnrollment[];
    totalEnrolled: number;
  }> {
    const response = await apiClient.get<
      ApiResponse<{
        course: ICourse;
        enrollments: IEnrollment[];
        totalEnrolled: number;
      }>
    >(`/enrollments/course/${courseId}`);
    return response.data.data!;
  },

  async dropEnrollment(enrollmentId: string): Promise<IEnrollment> {
    const response = await apiClient.patch<ApiResponse<{ enrollment: IEnrollment }>>(
      `/enrollments/${enrollmentId}/drop`
    );
    return response.data.data!.enrollment;
  },

  async updateEnrollmentStatus(enrollmentId: string, status: EnrollmentStatus): Promise<IEnrollment> {
    const response = await apiClient.patch<ApiResponse<{ enrollment: IEnrollment }>>(
      `/enrollments/${enrollmentId}/status`,
      { status }
    );
    return response.data.data!.enrollment;
  },

  // --- Course Materials ---
  async getMaterialsByCourse(courseId: string): Promise<{
    course: ICourse;
    materials: ICourseMaterial[];
  }> {
    const response = await apiClient.get<
      ApiResponse<{
        course: ICourse;
        materials: ICourseMaterial[];
      }>
    >(`/course-materials/course/${courseId}`);
    return response.data.data!;
  },

  async getMaterialById(materialId: string): Promise<ICourseMaterial> {
    const response = await apiClient.get<ApiResponse<{ material: ICourseMaterial }>>(
      `/course-materials/${materialId}`
    );
    return response.data.data!.material;
  },

  async createMaterial(payload: CreateMaterialPayload): Promise<ICourseMaterial> {
    const response = await apiClient.post<ApiResponse<{ material: ICourseMaterial }>>(
      '/course-materials',
      payload
    );
    return response.data.data!.material;
  },

  async updateMaterial(materialId: string, payload: UpdateMaterialPayload): Promise<ICourseMaterial> {
    const response = await apiClient.patch<ApiResponse<{ material: ICourseMaterial }>>(
      `/course-materials/${materialId}`,
      payload
    );
    return response.data.data!.material;
  },

  async deleteMaterial(materialId: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/course-materials/${materialId}`);
  },
};

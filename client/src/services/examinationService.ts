import { apiClient } from './apiClient.js';
import { ApiResponse } from '../types/index.js';
import {
  IExam,
  IResult,
  IGrade,
  ITranscript,
  CreateExamPayload,
  UpdateExamPayload,
  SaveResultPayload,
  BatchSaveResultsPayload,
  SaveSemesterPayload,
} from '../types/examination.js';
import { ICourse } from '../types/lms.js';

export const examinationService = {
  // --- Examinations ---
  async getExamsByCourse(courseId: string): Promise<{ course: ICourse; exams: IExam[] }> {
    const response = await apiClient.get<ApiResponse<{ course: ICourse; exams: IExam[] }>>(
      `/exams/course/${courseId}`
    );
    return response.data.data!;
  },

  async getExamById(examId: string): Promise<IExam> {
    const response = await apiClient.get<ApiResponse<{ exam: IExam }>>(`/exams/${examId}`);
    return response.data.data!.exam;
  },

  async createExam(payload: CreateExamPayload): Promise<IExam> {
    const response = await apiClient.post<ApiResponse<{ exam: IExam }>>('/exams', payload);
    return response.data.data!.exam;
  },

  async updateExam(examId: string, payload: UpdateExamPayload): Promise<IExam> {
    const response = await apiClient.patch<ApiResponse<{ exam: IExam }>>(`/exams/${examId}`, payload);
    return response.data.data!.exam;
  },

  async deleteExam(examId: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/exams/${examId}`);
  },

  // --- Examination Results ---
  async saveResult(payload: SaveResultPayload): Promise<IResult> {
    const response = await apiClient.post<ApiResponse<{ result: IResult }>>('/results', payload);
    return response.data.data!.result;
  },

  async batchSaveResults(payload: BatchSaveResultsPayload): Promise<{ savedCount: number; results: IResult[] }> {
    const response = await apiClient.post<ApiResponse<{ savedCount: number; results: IResult[] }>>(
      '/results/batch',
      payload
    );
    return response.data.data!;
  },

  async getResultsByExam(examId: string): Promise<{
    exam: IExam;
    results: IResult[];
    enrolledStudents: any[];
  }> {
    const response = await apiClient.get<
      ApiResponse<{
        exam: IExam;
        results: IResult[];
        enrolledStudents: any[];
      }>
    >(`/results/exam/${examId}`);
    return response.data.data!;
  },

  async getMyResults(): Promise<IResult[]> {
    const response = await apiClient.get<ApiResponse<{ results: IResult[] }>>('/results/my');
    return response.data.data!.results;
  },

  // --- Course Final Grades & CGPA Transcript ---
  async finalizeCourseGrades(courseId: string): Promise<{ course: ICourse; finalizedCount: number; grades: IGrade[] }> {
    const response = await apiClient.post<
      ApiResponse<{ course: ICourse; finalizedCount: number; grades: IGrade[] }>
    >(`/grades/finalize/${courseId}`);
    return response.data.data!;
  },

  async getCourseGrades(courseId: string): Promise<IGrade[]> {
    const response = await apiClient.get<ApiResponse<{ grades: IGrade[] }>>(`/grades/course/${courseId}`);
    return response.data.data!.grades;
  },

  async getMyTranscript(): Promise<ITranscript> {
    const response = await apiClient.get<any>('/grades/transcript/my');
    const resData = response.data?.data;
    if (resData && resData.transcript) {
      return resData.transcript;
    }
    return (resData as ITranscript) || {
      semesters: [],
      cgpa: 0,
      overallCgpa: 0,
      totalCreditsAttempted: 0,
      totalCreditsEarned: 0,
      totalEarnedCredits: 0,
      totalCoursesCompleted: 0,
      academicStanding: 'Good Standing',
      generatedAt: new Date().toISOString(),
    };
  },

  async saveSemester(payload: SaveSemesterPayload): Promise<{ savedRecord: any; transcript: ITranscript }> {
    const response = await apiClient.post<ApiResponse<{ savedRecord: any; transcript: ITranscript }>>(
      '/grades/semesters',
      payload
    );
    return response.data.data!;
  },

  async deleteSemester(semesterId: string): Promise<ITranscript> {
    const response = await apiClient.delete<ApiResponse<ITranscript>>(`/grades/semesters/${semesterId}`);
    return response.data.data!;
  },
};

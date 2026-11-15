import { Request, Response, NextFunction } from 'express';
import { ExamService } from './exam.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class ExamController {
  public static async createExam(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const teacherId = req.user!.userId;
      const role = req.user!.role;
      const exam = await ExamService.createExam(universityId, teacherId, role, req.body);
      ApiResponse.created(res, 'Exam scheduled successfully', { exam });
    } catch (error) {
      next(error);
    }
  }

  public static async getExamsByCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const role = req.user!.role;
      const result = await ExamService.getExamsByCourse(universityId, req.params.courseId, userId, role);
      ApiResponse.success(res, 'Course exams retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  public static async getExamById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const exam = await ExamService.getExamById(universityId, req.params.id);
      ApiResponse.success(res, 'Exam details retrieved successfully', { exam });
    } catch (error) {
      next(error);
    }
  }

  public static async updateExam(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const teacherId = req.user!.userId;
      const role = req.user!.role;
      const exam = await ExamService.updateExam(universityId, req.params.id, teacherId, role, req.body);
      ApiResponse.success(res, 'Exam updated successfully', { exam });
    } catch (error) {
      next(error);
    }
  }

  public static async deleteExam(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const teacherId = req.user!.userId;
      const role = req.user!.role;
      await ExamService.deleteExam(universityId, req.params.id, teacherId, role);
      ApiResponse.success(res, 'Exam deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

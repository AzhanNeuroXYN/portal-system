import { Request, Response, NextFunction } from 'express';
import { ResultService } from './result.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class ResultController {
  public static async saveResult(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const teacherId = req.user!.userId;
      const role = req.user!.role;
      const result = await ResultService.saveResult(universityId, teacherId, role, req.body);
      ApiResponse.success(res, 'Marks saved successfully', { result });
    } catch (error) {
      next(error);
    }
  }

  public static async batchSaveResults(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const teacherId = req.user!.userId;
      const role = req.user!.role;
      const data = await ResultService.batchSaveResults(universityId, teacherId, role, req.body);
      ApiResponse.success(res, `${data.savedCount} student result(s) saved successfully`, data);
    } catch (error) {
      next(error);
    }
  }

  public static async getResultsByExam(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const callerUserId = req.user!.userId;
      const callerRole = req.user!.role;
      const data = await ResultService.getResultsByExam(
        universityId,
        req.params.examId,
        callerUserId,
        callerRole
      );
      ApiResponse.success(res, 'Exam results retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  }

  public static async getMyResults(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const studentId = req.user!.userId;
      const results = await ResultService.getMyResults(universityId, studentId);
      ApiResponse.success(res, 'Student examination results retrieved successfully', { results });
    } catch (error) {
      next(error);
    }
  }
}

import { Request, Response, NextFunction } from 'express';
import { GradingService } from '../../services/grading/grading.service.js';
import { Grade } from '../../models/Grade.js';
import { Types } from 'mongoose';
import { ApiResponse } from '../../utils/apiResponse.js';

export class GradeController {
  public static async finalizeCourseGrades(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const instructorUserId = req.user!.userId;
      const callerRole = req.user!.role;
      const data = await GradingService.finalizeCourseGrades(
        universityId,
        req.params.courseId,
        instructorUserId,
        callerRole
      );
      ApiResponse.success(res, 'Course grades calculated and finalized successfully', data);
    } catch (error) {
      next(error);
    }
  }

  public static async getMyTranscript(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const studentId = req.user!.userId;
      const transcript = await GradingService.getStudentTranscript(universityId, studentId);
      ApiResponse.success(res, 'Academic transcript retrieved successfully', {
        transcript,
        ...transcript,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async saveStudentSemester(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const studentId = req.user!.userId;
      const data = await GradingService.saveStudentSemester(universityId, studentId, req.body);
      ApiResponse.success(res, 'Semester record saved successfully', data);
    } catch (error) {
      next(error);
    }
  }

  public static async deleteStudentSemester(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const studentId = req.user!.userId;
      const data = await GradingService.deleteStudentSemester(universityId, studentId, req.params.semesterId);
      ApiResponse.success(res, 'Semester record deleted successfully', data);
    } catch (error) {
      next(error);
    }
  }

  public static async getStudentSemesters(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const studentId = req.user!.userId;
      const data = await GradingService.getStudentTranscript(universityId, studentId);
      ApiResponse.success(res, 'Semester records retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  }

  public static async getCourseGrades(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const courseId = req.params.courseId;

      const grades = await Grade.find({
        courseId: new Types.ObjectId(courseId),
        universityId: new Types.ObjectId(universityId),
      })
        .populate('studentId', 'firstName lastName email identifier')
        .populate('semesterId', 'name academicYear')
        .sort({ gradeLetter: 1, totalMarks: -1 });

      ApiResponse.success(res, 'Course final grades retrieved successfully', { grades });
    } catch (error) {
      next(error);
    }
  }
}

import { Request, Response, NextFunction } from 'express';
import { EnrollmentService } from './enrollment.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class EnrollmentController {
  public static async enrollStudent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const studentId = req.user!.userId;
      const enrollment = await EnrollmentService.enrollStudent(universityId, studentId, req.body);
      ApiResponse.created(res, 'Successfully enrolled in course', { enrollment });
    } catch (error) {
      next(error);
    }
  }

  public static async getMyEnrollments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const studentId = req.user!.userId;
      const enrollments = await EnrollmentService.getMyEnrollments(universityId, studentId);
      ApiResponse.success(res, 'Student enrollments retrieved successfully', { enrollments });
    } catch (error) {
      next(error);
    }
  }

  public static async getCourseEnrollments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const callerUserId = req.user!.userId;
      const callerRole = req.user!.role;
      const data = await EnrollmentService.getCourseEnrollments(
        universityId,
        req.params.courseId,
        callerUserId,
        callerRole
      );
      ApiResponse.success(res, 'Course enrollments retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  }

  public static async dropEnrollment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const studentId = req.user!.userId;
      const enrollment = await EnrollmentService.dropEnrollment(universityId, studentId, req.params.id);
      ApiResponse.success(res, 'Course enrollment dropped successfully', { enrollment });
    } catch (error) {
      next(error);
    }
  }

  public static async updateEnrollmentStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const enrollment = await EnrollmentService.updateEnrollmentStatus(
        universityId,
        req.params.id,
        req.body.status
      );
      ApiResponse.success(res, 'Enrollment status updated successfully', { enrollment });
    } catch (error) {
      next(error);
    }
  }
}

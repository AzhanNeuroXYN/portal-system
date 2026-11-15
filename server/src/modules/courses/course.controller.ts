import { Request, Response, NextFunction } from 'express';
import { CourseService } from './course.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class CourseController {
  public static async createCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const course = await CourseService.createCourse(universityId, req.body);
      ApiResponse.created(res, 'Course created successfully', { course });
    } catch (error) {
      next(error);
    }
  }

  public static async updateCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const course = await CourseService.updateCourse(universityId, req.params.id, req.body);
      ApiResponse.success(res, 'Course updated successfully', { course });
    } catch (error) {
      next(error);
    }
  }

  public static async getCourseById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const course = await CourseService.getCourseById(universityId, req.params.id);
      ApiResponse.success(res, 'Course retrieved successfully', { course });
    } catch (error) {
      next(error);
    }
  }

  public static async listCourses(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const result = await CourseService.listCourses(universityId, req.query as any);
      ApiResponse.success(res, 'Courses retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  public static async getAssignedCourses(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const teacherId = req.user!.userId;
      const courses = await CourseService.getAssignedCourses(universityId, teacherId);
      ApiResponse.success(res, 'Assigned courses retrieved successfully', { courses });
    } catch (error) {
      next(error);
    }
  }

  public static async deleteCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      await CourseService.deleteCourse(universityId, req.params.id);
      ApiResponse.success(res, 'Course deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

import { Request, Response, NextFunction } from 'express';
import { CourseMaterialService } from './courseMaterial.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class CourseMaterialController {
  public static async createMaterial(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const userRole = req.user!.role;
      const material = await CourseMaterialService.createMaterial(
        universityId,
        userId,
        userRole,
        req.body
      );
      ApiResponse.created(res, 'Course material uploaded successfully', { material });
    } catch (error) {
      next(error);
    }
  }

  public static async getMaterialsByCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const userRole = req.user!.role;
      const result = await CourseMaterialService.getMaterialsByCourse(
        universityId,
        req.params.courseId,
        userId,
        userRole
      );
      ApiResponse.success(res, 'Course materials retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  public static async getMaterialById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const userRole = req.user!.role;
      const material = await CourseMaterialService.getMaterialById(
        universityId,
        req.params.id,
        userId,
        userRole
      );
      ApiResponse.success(res, 'Course material retrieved successfully', { material });
    } catch (error) {
      next(error);
    }
  }

  public static async updateMaterial(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const userRole = req.user!.role;
      const material = await CourseMaterialService.updateMaterial(
        universityId,
        req.params.id,
        userId,
        userRole,
        req.body
      );
      ApiResponse.success(res, 'Course material updated successfully', { material });
    } catch (error) {
      next(error);
    }
  }

  public static async deleteMaterial(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const userRole = req.user!.role;
      await CourseMaterialService.deleteMaterial(
        universityId,
        req.params.id,
        userId,
        userRole
      );
      ApiResponse.success(res, 'Course material deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

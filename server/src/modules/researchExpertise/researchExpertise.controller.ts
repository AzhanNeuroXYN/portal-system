import { Request, Response, NextFunction } from 'express';
import { ResearchExpertiseService } from './researchExpertise.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class ResearchExpertiseController {
  public static async addExpertise(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const expertise = await ResearchExpertiseService.addExpertise(userId, universityId, req.body);
      ApiResponse.created(res, 'Research expertise added successfully', { expertise });
    } catch (error) {
      next(error);
    }
  }

  public static async getMyExpertise(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const items = await ResearchExpertiseService.getMyExpertise(userId, universityId);
      ApiResponse.success(res, 'Personal research expertise retrieved', { items });
    } catch (error) {
      next(error);
    }
  }

  public static async updateExpertise(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const expertise = await ResearchExpertiseService.updateExpertise(
        req.params.id,
        userId,
        universityId,
        req.body
      );
      ApiResponse.success(res, 'Research expertise updated successfully', { expertise });
    } catch (error) {
      next(error);
    }
  }

  public static async deleteExpertise(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      await ResearchExpertiseService.deleteExpertise(req.params.id, userId, universityId);
      ApiResponse.success(res, 'Research expertise removed successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async listExpertise(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const { category, search } = req.query;
      const items = await ResearchExpertiseService.listExpertise(universityId, {
        category: category as string,
        search: search as string,
      });
      ApiResponse.success(res, 'Research expertise list retrieved', { items });
    } catch (error) {
      next(error);
    }
  }
}

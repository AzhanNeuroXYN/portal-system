import { Request, Response, NextFunction } from 'express';
import { JobService } from './job.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class JobController {
  public static async createJob(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const job = await JobService.createJob(universityId, userId, req.body);
      ApiResponse.created(res, 'Job posted successfully', { job });
    } catch (error) {
      next(error);
    }
  }

  public static async listJobs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const result = await JobService.listJobs(universityId, req.query as any);
      ApiResponse.success(res, 'Job postings retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  public static async getJobById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const job = await JobService.getJobById(universityId, req.params.id);
      ApiResponse.success(res, 'Job details retrieved successfully', { job });
    } catch (error) {
      next(error);
    }
  }

  public static async closeJob(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const role = req.user!.role;
      const job = await JobService.closeJob(universityId, req.params.id, userId, role);
      ApiResponse.success(res, 'Job posting closed successfully', { job });
    } catch (error) {
      next(error);
    }
  }

  public static async deleteJob(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const role = req.user!.role;
      await JobService.deleteJob(universityId, req.params.id, userId, role);
      ApiResponse.success(res, 'Job posting deleted successfully', null);
    } catch (error) {
      next(error);
    }
  }
}

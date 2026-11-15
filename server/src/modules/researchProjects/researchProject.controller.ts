import { Request, Response, NextFunction } from 'express';
import { ResearchProjectService } from './researchProject.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class ResearchProjectController {
  public static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const project = await ResearchProjectService.createProject(userId, universityId, req.body);
      ApiResponse.created(res, 'Research project created successfully', { project });
    } catch (error) {
      next(error);
    }
  }

  public static async getMine(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const projects = await ResearchProjectService.getMyProjects(userId, universityId);
      ApiResponse.success(res, 'Personal research projects retrieved', { projects });
    } catch (error) {
      next(error);
    }
  }

  public static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const project = await ResearchProjectService.updateProject(
        req.params.id,
        userId,
        universityId,
        req.body
      );
      ApiResponse.success(res, 'Research project updated successfully', { project });
    } catch (error) {
      next(error);
    }
  }

  public static async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const project = await ResearchProjectService.updateStatus(
        req.params.id,
        userId,
        universityId,
        req.body.status
      );
      ApiResponse.success(res, 'Research project status updated successfully', { project });
    } catch (error) {
      next(error);
    }
  }

  public static async adminVerify(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const adminUserId = req.user!.userId;
      const adminUniversityId = req.user!.universityId;
      const { verificationStatus, verificationNotes } = req.body;
      const project = await ResearchProjectService.adminVerifyProject(
        req.params.id,
        adminUserId,
        adminUniversityId,
        verificationStatus,
        verificationNotes
      );
      ApiResponse.success(res, `Research project marked as ${verificationStatus}`, { project });
    } catch (error) {
      next(error);
    }
  }

  public static async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const userRole = req.user!.role;
      await ResearchProjectService.deleteProject(req.params.id, userId, universityId, userRole);
      ApiResponse.success(res, 'Research project deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const { teacherProfileId, status, verificationStatus, search, page, limit } = req.query;
      const result = await ResearchProjectService.listProjects(universityId, {
        teacherProfileId: teacherProfileId as string,
        status: status as string,
        verificationStatus: verificationStatus as string,
        search: search as string,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      });
      ApiResponse.success(res, 'Research projects retrieved', {
        projects: result.projects,
      }, 200, result.meta);
    } catch (error) {
      next(error);
    }
  }
}

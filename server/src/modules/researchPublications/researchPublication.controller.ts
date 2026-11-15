import { Request, Response, NextFunction } from 'express';
import { ResearchPublicationService } from './researchPublication.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class ResearchPublicationController {
  public static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const publication = await ResearchPublicationService.createPublication(userId, universityId, req.body);
      ApiResponse.created(res, 'Publication added successfully', { publication });
    } catch (error) {
      next(error);
    }
  }

  public static async getMine(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const publications = await ResearchPublicationService.getMyPublications(userId, universityId);
      ApiResponse.success(res, 'Personal publications list retrieved', { publications });
    } catch (error) {
      next(error);
    }
  }

  public static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const publication = await ResearchPublicationService.updatePublication(
        req.params.id,
        userId,
        universityId,
        req.body
      );
      ApiResponse.success(res, 'Publication updated successfully', { publication });
    } catch (error) {
      next(error);
    }
  }

  public static async submitForReview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const publication = await ResearchPublicationService.submitForVerification(
        req.params.id,
        userId,
        universityId
      );
      ApiResponse.success(res, 'Publication submitted for administrator verification', { publication });
    } catch (error) {
      next(error);
    }
  }

  public static async adminVerify(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const adminUserId = req.user!.userId;
      const adminUniversityId = req.user!.universityId;
      const { verificationStatus, verificationNotes } = req.body;
      const publication = await ResearchPublicationService.adminVerifyPublication(
        req.params.id,
        adminUserId,
        adminUniversityId,
        verificationStatus,
        verificationNotes
      );
      ApiResponse.success(res, `Publication marked as ${verificationStatus}`, { publication });
    } catch (error) {
      next(error);
    }
  }

  public static async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const universityId = req.user!.universityId;
      const userRole = req.user!.role;
      await ResearchPublicationService.deletePublication(req.params.id, userId, universityId, userRole);
      ApiResponse.success(res, 'Publication record removed successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const callerRole = req.user!.role;
      const { teacherProfileId, publicationType, verificationStatus, search, page, limit } = req.query;
      const result = await ResearchPublicationService.listPublications(universityId, callerRole, {
        teacherProfileId: teacherProfileId as string,
        publicationType: publicationType as string,
        verificationStatus: verificationStatus as string,
        search: search as string,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      });
      ApiResponse.success(res, 'Publications list retrieved', {
        publications: result.publications,
      }, 200, result.meta);
    } catch (error) {
      next(error);
    }
  }
}

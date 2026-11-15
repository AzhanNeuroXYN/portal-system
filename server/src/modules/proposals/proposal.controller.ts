import { Request, Response, NextFunction } from 'express';
import { ProposalService } from './proposal.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class ProposalController {
  /**
   * POST /api/v1/proposals
   * Student submits a new proposal.
   */
  public static async submitProposal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentUserId = req.user!.userId;
      const universityId = req.user!.universityId;
      const proposal = await ProposalService.submitProposal(studentUserId, universityId, req.body);
      ApiResponse.created(res, 'FYP proposal submitted successfully with AI compatibility analysis', {
        proposal,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/proposals/me
   * Student views their own proposal history.
   */
  public static async getMyProposals(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentUserId = req.user!.userId;
      const universityId = req.user!.universityId;
      const proposals = await ProposalService.getMyProposals(studentUserId, universityId);
      ApiResponse.success(res, 'Student proposals retrieved successfully', { proposals });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/proposals/received
   * Teacher views received proposals with pagination & filtering.
   */
  public static async getReceivedProposals(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const teacherUserId = req.user!.userId;
      const universityId = req.user!.universityId;
      const result = await ProposalService.getReceivedProposals(teacherUserId, universityId, req.query as any);
      ApiResponse.success(res, 'Received proposals retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/proposals/:id/review
   * Teacher reviews (accepts/rejects) a pending proposal.
   */
  public static async reviewProposal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const teacherUserId = req.user!.userId;
      const universityId = req.user!.universityId;
      const proposal = await ProposalService.reviewProposal(
        req.params.id,
        teacherUserId,
        universityId,
        req.body
      );
      ApiResponse.success(
        res,
        `Proposal ${proposal.status === 'ACCEPTED' ? 'accepted' : 'rejected'} successfully`,
        { proposal }
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/proposals/:id/withdraw
   * Student withdraws their own pending proposal.
   */
  public static async withdrawProposal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentUserId = req.user!.userId;
      const universityId = req.user!.universityId;
      const proposal = await ProposalService.withdrawProposal(req.params.id, studentUserId, universityId);
      ApiResponse.success(res, 'Proposal withdrawn successfully', { proposal });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/proposals/:id/complete
   * Admin or Teacher marks proposal completed, releasing supervisor capacity.
   */
  public static async completeProposal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const callerUserId = req.user!.userId;
      const callerRole = req.user!.role;
      const universityId = req.user!.universityId;
      const proposal = await ProposalService.completeProposal(
        req.params.id,
        callerUserId,
        callerRole,
        universityId
      );
      ApiResponse.success(res, 'Proposal successfully marked completed and supervision slot released', {
        proposal,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/proposals/admin
   * Admin views university-wide proposals with pagination and filters.
   */
  public static async getAdminProposals(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const result = await ProposalService.getAdminProposals(universityId, req.query as any);
      ApiResponse.success(res, 'University proposals retrieved for administration', result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/proposals/:id
   * Get single proposal by ID with authorization checks.
   */
  public static async getProposalById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const callerUserId = req.user!.userId;
      const callerRole = req.user!.role;
      const universityId = req.user!.universityId;
      const proposal = await ProposalService.getProposalById(
        req.params.id,
        callerUserId,
        callerRole,
        universityId
      );
      ApiResponse.success(res, 'Proposal details retrieved', { proposal });
    } catch (error) {
      next(error);
    }
  }
}

import { Request, Response, NextFunction } from 'express';
import { HelpDeskService } from './helpdesk.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class HelpDeskController {
  public static async chat(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const { message } = req.body;
      const result = await HelpDeskService.processChatMessage(universityId, message);
      ApiResponse.success(res, 'AI Assistant processed message', result);
    } catch (error) {
      next(error);
    }
  }

  public static async createTicket(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const ticket = await HelpDeskService.createTicket(universityId, userId, req.body);
      ApiResponse.created(res, 'Support ticket created successfully', { ticket });
    } catch (error) {
      next(error);
    }
  }

  public static async getMyTickets(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const tickets = await HelpDeskService.getMyTickets(universityId, userId);
      ApiResponse.success(res, 'Personal support tickets retrieved', { tickets });
    } catch (error) {
      next(error);
    }
  }

  public static async getAllTickets(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const result = await HelpDeskService.getAllTickets(universityId, req.query as any);
      ApiResponse.success(res, 'All support tickets retrieved', result);
    } catch (error) {
      next(error);
    }
  }

  public static async getTicketById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const userRole = req.user!.role;
      const ticket = await HelpDeskService.getTicketById(universityId, userId, userRole, req.params.id);
      ApiResponse.success(res, 'Support ticket details retrieved', { ticket });
    } catch (error) {
      next(error);
    }
  }

  public static async updateTicket(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const adminId = req.user!.userId;
      const ticket = await HelpDeskService.updateTicket(universityId, adminId, req.params.id, req.body);
      ApiResponse.success(res, 'Support ticket updated successfully', { ticket });
    } catch (error) {
      next(error);
    }
  }

  public static async listFAQs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const category = req.query.category as string | undefined;
      const faqs = await HelpDeskService.listFAQs(universityId, category);
      ApiResponse.success(res, 'Institutional FAQs retrieved', { faqs });
    } catch (error) {
      next(error);
    }
  }

  public static async createFAQ(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const faq = await HelpDeskService.createFAQ(universityId, req.body);
      ApiResponse.created(res, 'FAQ created successfully', { faq });
    } catch (error) {
      next(error);
    }
  }
}

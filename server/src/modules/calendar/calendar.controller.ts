import { Request, Response, NextFunction } from 'express';
import { CalendarService } from './calendar.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export class CalendarController {
  public static async createEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const event = await CalendarService.createEvent(universityId, userId, req.body);
      ApiResponse.created(res, 'Calendar event created successfully', { event });
    } catch (error) {
      next(error);
    }
  }

  public static async getEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const events = await CalendarService.getEvents(universityId, userId, req.query as any);
      ApiResponse.success(res, 'Calendar events retrieved successfully', { events });
    } catch (error) {
      next(error);
    }
  }

  public static async getEventsForMonth(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const userRole = req.user!.role;
      const year = parseInt(req.params.year, 10);
      const month = parseInt(req.params.month, 10);

      const items = await CalendarService.getEventsForMonth(
        universityId,
        userId,
        userRole,
        year,
        month
      );
      ApiResponse.success(res, `Month calendar events for ${year}-${month} retrieved`, {
        events: items,
        year,
        month,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getEventById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const event = await CalendarService.getEventById(universityId, userId, req.params.id);
      ApiResponse.success(res, 'Calendar event details retrieved', { event });
    } catch (error) {
      next(error);
    }
  }

  public static async updateEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const event = await CalendarService.updateEvent(universityId, userId, req.params.id, req.body);
      ApiResponse.success(res, 'Calendar event updated successfully', { event });
    } catch (error) {
      next(error);
    }
  }

  public static async toggleCompletion(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      const event = await CalendarService.toggleCompletion(universityId, userId, req.params.id);
      ApiResponse.success(res, 'Event completion status toggled', { event });
    } catch (error) {
      next(error);
    }
  }

  public static async deleteEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const universityId = req.user!.universityId;
      const userId = req.user!.userId;
      await CalendarService.deleteEvent(universityId, userId, req.params.id);
      ApiResponse.success(res, 'Calendar event deleted successfully', null);
    } catch (error) {
      next(error);
    }
  }
}

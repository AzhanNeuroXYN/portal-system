import { z } from 'zod';
import { CalendarEventType } from '../../models/CalendarEvent.js';

export const createCalendarEventSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title cannot be empty')
    .max(200, 'Title cannot exceed 200 characters'),
  description: z.string().trim().max(1000, 'Description cannot exceed 1000 characters').optional(),
  eventDate: z.coerce.date({ required_error: 'Event date is required' }),
  endTime: z.coerce.date().optional(),
  eventType: z
    .nativeEnum(CalendarEventType)
    .default(CalendarEventType.TODO),
  isCompleted: z.boolean().default(false),
  relatedCourseId: z.string().trim().optional(),
  relatedWorkspaceId: z.string().trim().optional(),
});

export const updateCalendarEventSchema = z.object({
  title: z.string().trim().min(1, 'Title cannot be empty').max(200).optional(),
  description: z.string().trim().max(1000).optional(),
  eventDate: z.coerce.date().optional(),
  endTime: z.coerce.date().optional(),
  eventType: z.nativeEnum(CalendarEventType).optional(),
  isCompleted: z.boolean().optional(),
  relatedCourseId: z.string().trim().optional(),
  relatedWorkspaceId: z.string().trim().optional(),
});

export const queryCalendarEventsSchema = z.object({
  eventType: z.nativeEnum(CalendarEventType).optional(),
  isCompleted: z
    .string()
    .optional()
    .transform((val) => {
      if (val === 'true') return true;
      if (val === 'false') return false;
      return undefined;
    }),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  search: z.string().trim().optional(),
});

export const monthParamsSchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100),
  month: z.coerce.number().int().min(1).max(12),
});

export type CreateCalendarEventInput = z.infer<typeof createCalendarEventSchema>;
export type UpdateCalendarEventInput = z.infer<typeof updateCalendarEventSchema>;
export type QueryCalendarEventsInput = z.infer<typeof queryCalendarEventsSchema>;
export type MonthParamsInput = z.infer<typeof monthParamsSchema>;

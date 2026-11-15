import { z } from 'zod';
import { FAQCategory } from '../../models/FAQ.js';
import { TicketStatus, TicketPriority } from '../../models/SupportTicket.js';

export const chatMessageSchema = z.object({
  message: z
    .string({ required_error: 'Message is required' })
    .trim()
    .min(1, 'Message cannot be empty')
    .max(1000, 'Message cannot exceed 1000 characters'),
});

export const createTicketSchema = z.object({
  subject: z
    .string({ required_error: 'Subject is required' })
    .trim()
    .min(3, 'Subject must be at least 3 characters')
    .max(200, 'Subject cannot exceed 200 characters'),
  description: z
    .string({ required_error: 'Description is required' })
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(5000, 'Description cannot exceed 5000 characters'),
  priority: z.nativeEnum(TicketPriority).default(TicketPriority.MEDIUM),
  category: z.string().trim().optional(),
});

export const updateTicketSchema = z.object({
  status: z.nativeEnum(TicketStatus).optional(),
  priority: z.nativeEnum(TicketPriority).optional(),
  adminResponse: z.string().trim().max(5000).optional(),
});

export const queryTicketsSchema = z.object({
  status: z.nativeEnum(TicketStatus).optional(),
  priority: z.nativeEnum(TicketPriority).optional(),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const createFAQSchema = z.object({
  question: z
    .string({ required_error: 'Question is required' })
    .trim()
    .min(3, 'Question must be at least 3 characters')
    .max(300, 'Question cannot exceed 300 characters'),
  answer: z
    .string({ required_error: 'Answer is required' })
    .trim()
    .min(5, 'Answer must be at least 5 characters')
    .max(3000, 'Answer cannot exceed 3000 characters'),
  category: z.nativeEnum(FAQCategory).default(FAQCategory.GENERAL),
  keywords: z.array(z.string().trim()).default([]),
});

export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
export type QueryTicketsInput = z.infer<typeof queryTicketsSchema>;
export type CreateFAQInput = z.infer<typeof createFAQSchema>;

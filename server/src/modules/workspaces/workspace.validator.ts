import { z } from 'zod';
import { WorkspaceStatus } from '../../models/ProjectWorkspace.js';
import { MilestoneStatus } from '../../models/Milestone.js';
import { MeetingStatus } from '../../models/Meeting.js';

export const updateWorkspaceStatusSchema = z.object({
  status: z.nativeEnum(WorkspaceStatus),
});

export const createMilestoneSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title cannot exceed 200 characters'),
  description: z
    .string()
    .trim()
    .min(5, 'Description must be at least 5 characters')
    .max(3000, 'Description cannot exceed 3000 characters'),
  dueDate: z.string().or(z.date()).transform((val) => new Date(val)),
  order: z.number().int().optional(),
});

export const submitMilestoneSchema = z.object({
  submissionUrl: z
    .string()
    .trim()
    .refine((val) => !val || val.startsWith('http://') || val.startsWith('https://'), {
      message: 'Submission link must begin with http:// or https://',
    })
    .optional(),
  submissionNotes: z
    .string()
    .trim()
    .min(2, 'Submission notes or description must be at least 2 characters')
    .max(3000, 'Notes cannot exceed 3000 characters')
    .optional(),
});

export const reviewMilestoneSchema = z.object({
  decision: z.enum([MilestoneStatus.APPROVED, MilestoneStatus.REVISION_REQUIRED], {
    errorMap: () => ({ message: "Decision must be either 'APPROVED' or 'REVISION_REQUIRED'" }),
  }),
  teacherFeedback: z
    .string()
    .trim()
    .min(3, 'Feedback must be at least 3 characters long')
    .max(2000, 'Feedback cannot exceed 2000 characters'),
});

export const createMeetingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title cannot exceed 200 characters'),
  agenda: z
    .string()
    .trim()
    .min(5, 'Agenda must be at least 5 characters')
    .max(3000, 'Agenda cannot exceed 3000 characters'),
  scheduledAt: z.string().or(z.date()).transform((val) => new Date(val)),
  meetingLink: z
    .string()
    .trim()
    .refine((val) => !val || val.startsWith('http://') || val.startsWith('https://'), {
      message: 'Meeting link must begin with http:// or https://',
    })
    .optional(),
});

export const updateMeetingSchema = z.object({
  status: z.nativeEnum(MeetingStatus).optional(),
  notes: z.string().trim().max(3000, 'Notes cannot exceed 3000 characters').optional(),
  meetingLink: z
    .string()
    .trim()
    .refine((val) => !val || val.startsWith('http://') || val.startsWith('https://'), {
      message: 'Meeting link must begin with http:// or https://',
    })
    .optional(),
});

export type CreateMilestoneInput = z.infer<typeof createMilestoneSchema>;
export type SubmitMilestoneInput = z.infer<typeof submitMilestoneSchema>;
export type ReviewMilestoneInput = z.infer<typeof reviewMilestoneSchema>;
export type CreateMeetingInput = z.infer<typeof createMeetingSchema>;
export type UpdateMeetingInput = z.infer<typeof updateMeetingSchema>;

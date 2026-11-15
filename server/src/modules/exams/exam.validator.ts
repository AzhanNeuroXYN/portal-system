import { z } from 'zod';

export const createExamSchema = z.object({
  courseId: z
    .string({ required_error: 'Course ID is required' })
    .min(1, 'Please select a course for this examination'),
  title: z
    .string({ required_error: 'Exam title is required' })
    .trim()
    .min(2, 'Exam title must be at least 2 characters')
    .max(150, 'Exam title cannot exceed 150 characters'),
  maxMarks: z
    .number({ required_error: 'Maximum marks is required' })
    .positive('Max marks must be greater than zero')
    .max(500, 'Max marks cannot exceed 500'),
  examDate: z.string({ required_error: 'Exam date is required' }).datetime().or(
    z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'Must be a valid date format (YYYY-MM-DD)')
  ),
  description: z.string().trim().max(1000).optional(),
});

export const updateExamSchema = z.object({
  title: z.string().trim().min(2).max(150).optional(),
  maxMarks: z.number().positive().max(500).optional(),
  examDate: z
    .string()
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}/))
    .optional(),
  description: z.string().trim().max(1000).optional(),
});

export type CreateExamInput = z.infer<typeof createExamSchema>;
export type UpdateExamInput = z.infer<typeof updateExamSchema>;

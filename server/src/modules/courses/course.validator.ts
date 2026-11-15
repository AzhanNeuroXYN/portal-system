import { z } from 'zod';

export const createCourseSchema = z.object({
  departmentId: z
    .string({ required_error: 'Department ID is required' })
    .min(1, 'Please select an academic department'),
  programId: z
    .string({ required_error: 'Degree program ID is required' })
    .min(1, 'Please select a degree program'),
  title: z
    .string({ required_error: 'Course title is required' })
    .trim()
    .min(3, 'Course title must be at least 3 characters')
    .max(200, 'Course title cannot exceed 200 characters'),
  code: z
    .string({ required_error: 'Course code is required (e.g. CS-301)' })
    .trim()
    .toUpperCase()
    .min(2, 'Course code must be at least 2 characters')
    .max(20, 'Course code cannot exceed 20 characters'),
  creditHours: z
    .number({ required_error: 'Credit hours is required' })
    .int('Credit hours must be an integer')
    .min(1, 'Credit hours must be at least 1')
    .max(6, 'Credit hours cannot exceed 6'),
  assignedTeacherId: z.string().trim().optional(),
  isActive: z.boolean().optional().default(true),
});

export const updateCourseSchema = z.object({
  departmentId: z.string().min(1).optional(),
  programId: z.string().min(1).optional(),
  title: z.string().trim().min(3).max(200).optional(),
  code: z.string().trim().toUpperCase().min(2).max(20).optional(),
  creditHours: z.number().int().min(1).max(6).optional(),
  assignedTeacherId: z.string().trim().nullable().optional(),
  isActive: z.boolean().optional(),
});

export const queryCourseSchema = z.object({
  departmentId: z.string().optional(),
  programId: z.string().optional(),
  assignedTeacherId: z.string().optional(),
  isActive: z
    .string()
    .transform((val) => val === 'true')
    .optional(),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(50),
});

export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
export type QueryCourseInput = z.infer<typeof queryCourseSchema>;

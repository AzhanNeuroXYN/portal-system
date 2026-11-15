import { z } from 'zod';
import { DegreeLevel } from '../../models/Program.js';

export const createProgramSchema = z.object({
  departmentId: z
    .string({ required_error: 'Department ID is required' })
    .min(1, 'Please select an academic department'),
  name: z
    .string({ required_error: 'Program name is required' })
    .trim()
    .min(2, 'Program name must be at least 2 characters')
    .max(120, 'Program name cannot exceed 120 characters'),
  code: z
    .string({ required_error: 'Program code is required' })
    .trim()
    .toUpperCase()
    .min(2, 'Program code must be at least 2 characters')
    .max(15, 'Program code cannot exceed 15 characters'),
  degreeLevel: z.nativeEnum(DegreeLevel, {
    errorMap: () => ({
      message: 'Valid degree level required: ASSOCIATE, BS, MS, MPHIL, PHD, or OTHER',
    }),
  }),
  durationYears: z
    .number({ required_error: 'Duration in years is required' })
    .min(1, 'Duration must be at least 1 year')
    .max(7, 'Duration cannot exceed 7 years'),
  totalSemesters: z
    .number({ required_error: 'Total semesters is required' })
    .int('Total semesters must be an integer')
    .min(1, 'Must have at least 1 semester')
    .max(14, 'Total semesters cannot exceed 14'),
  totalCreditHours: z
    .number({ required_error: 'Total credit hours is required' })
    .int('Total credit hours must be an integer')
    .min(30, 'Total credit hours must be at least 30')
    .max(250, 'Total credit hours cannot exceed 250'),
  description: z.string().trim().max(1000).optional(),
  isActive: z.boolean().default(true).optional(),
});

export const updateProgramSchema = z.object({
  departmentId: z.string().optional(),
  name: z.string().trim().min(2).max(120).optional(),
  code: z.string().trim().toUpperCase().min(2).max(15).optional(),
  degreeLevel: z.nativeEnum(DegreeLevel).optional(),
  durationYears: z.number().min(1).max(7).optional(),
  totalSemesters: z.number().int().min(1).max(14).optional(),
  totalCreditHours: z.number().int().min(30).max(250).optional(),
  description: z.string().trim().max(1000).optional(),
  isActive: z.boolean().optional(),
});

export const toggleProgramStatusSchema = z.object({
  isActive: z.boolean({ required_error: 'isActive status flag is required' }),
});

export type CreateProgramInput = z.infer<typeof createProgramSchema>;
export type UpdateProgramInput = z.infer<typeof updateProgramSchema>;

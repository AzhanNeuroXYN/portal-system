import { z } from 'zod';

export const createDepartmentSchema = z.object({
  name: z
    .string({ required_error: 'Department name is required' })
    .trim()
    .min(2, 'Department name must be at least 2 characters')
    .max(100, 'Department name cannot exceed 100 characters'),
  code: z
    .string({ required_error: 'Department code is required' })
    .trim()
    .toUpperCase()
    .min(2, 'Department code must be at least 2 characters')
    .max(15, 'Department code cannot exceed 15 characters'),
  description: z.string().trim().max(500).optional(),
  headOfDepartment: z.string().trim().max(100).optional(),
  isActive: z.boolean().default(true).optional(),
});

export const updateDepartmentSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  code: z.string().trim().toUpperCase().min(2).max(15).optional(),
  description: z.string().trim().max(500).optional(),
  headOfDepartment: z.string().trim().max(100).optional(),
  isActive: z.boolean().optional(),
});

export const toggleDepartmentStatusSchema = z.object({
  isActive: z.boolean({ required_error: 'isActive status flag is required' }),
});

export type CreateDepartmentInput = z.infer<typeof createDepartmentSchema>;
export type UpdateDepartmentInput = z.infer<typeof updateDepartmentSchema>;

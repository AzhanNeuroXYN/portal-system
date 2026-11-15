import { z } from 'zod';

export const createFeeStructureSchema = z.object({
  programId: z
    .string({ required_error: 'Degree program ID is required' })
    .min(1, 'Please select a degree program'),
  semesterId: z
    .string({ required_error: 'Academic semester ID is required' })
    .min(1, 'Please select an academic semester'),
  tuitionFee: z
    .number({ required_error: 'Tuition fee is required' })
    .min(0, 'Tuition fee cannot be negative'),
  labFee: z.number().min(0, 'Lab fee cannot be negative').default(0),
  libraryFee: z.number().min(0, 'Library fee cannot be negative').default(0),
  examFee: z.number().min(0, 'Exam fee cannot be negative').default(0),
});

export const updateFeeStructureSchema = z.object({
  tuitionFee: z.number().min(0, 'Tuition fee cannot be negative').optional(),
  labFee: z.number().min(0, 'Lab fee cannot be negative').optional(),
  libraryFee: z.number().min(0, 'Library fee cannot be negative').optional(),
  examFee: z.number().min(0, 'Exam fee cannot be negative').optional(),
});

export const queryFeeStructureSchema = z.object({
  programId: z.string().optional(),
  semesterId: z.string().optional(),
});

export type CreateFeeStructureInput = z.infer<typeof createFeeStructureSchema>;
export type UpdateFeeStructureInput = z.infer<typeof updateFeeStructureSchema>;
export type QueryFeeStructureInput = z.infer<typeof queryFeeStructureSchema>;

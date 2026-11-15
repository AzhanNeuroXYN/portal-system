import { z } from 'zod';

export const upsertAlumniProfileSchema = z.object({
  graduationYear: z
    .number({ required_error: 'Graduation year is required' })
    .int('Graduation year must be an integer')
    .min(1970, 'Graduation year must be 1970 or later')
    .max(2050, 'Graduation year must be realistic (<= 2050)'),
  degreeCompleted: z
    .string({ required_error: 'Degree completed is required' })
    .trim()
    .min(2, 'Degree completed must be at least 2 characters')
    .max(100, 'Degree completed cannot exceed 100 characters'),
  currentCompany: z
    .string({ required_error: 'Current company is required' })
    .trim()
    .min(2, 'Company name must be at least 2 characters')
    .max(100, 'Company name cannot exceed 100 characters'),
  currentRole: z
    .string({ required_error: 'Current role is required' })
    .trim()
    .min(2, 'Current role must be at least 2 characters')
    .max(100, 'Current role cannot exceed 100 characters'),
  linkedInUrl: z
    .string()
    .trim()
    .url('Please provide a valid LinkedIn URL')
    .or(z.string().regex(/^https?:\/\/(www\.)?linkedin\.com\//i, 'Must be a valid LinkedIn URL'))
    .optional()
    .or(z.literal('')),
  isPublic: z.boolean().default(true),
  bio: z.string().trim().max(1000, 'Bio cannot exceed 1000 characters').optional(),
  skills: z.array(z.string().trim()).default([]),
});

export const queryAlumniSchema = z.object({
  search: z.string().trim().optional(),
  graduationYear: z.coerce.number().optional(),
  company: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type UpsertAlumniProfileInput = z.infer<typeof upsertAlumniProfileSchema>;
export type QueryAlumniInput = z.infer<typeof queryAlumniSchema>;

import { z } from 'zod';
import { EmploymentType } from '../../models/JobPosting.js';

export const createJobPostingSchema = z.object({
  title: z
    .string({ required_error: 'Job title is required' })
    .trim()
    .min(2, 'Job title must be at least 2 characters')
    .max(150, 'Job title cannot exceed 150 characters'),
  company: z
    .string({ required_error: 'Company name is required' })
    .trim()
    .min(2, 'Company name must be at least 2 characters')
    .max(100, 'Company name cannot exceed 100 characters'),
  location: z
    .string({ required_error: 'Location or Remote policy is required' })
    .trim()
    .min(2, 'Location must be at least 2 characters')
    .max(100, 'Location cannot exceed 100 characters'),
  employmentType: z.nativeEnum(EmploymentType, {
    required_error: 'Employment type is required (FULL_TIME, PART_TIME, INTERNSHIP, CONTRACT)',
  }),
  description: z
    .string({ required_error: 'Job description is required' })
    .trim()
    .min(10, 'Job description must be at least 10 characters')
    .max(5000, 'Job description cannot exceed 5000 characters'),
  requirements: z.array(z.string().trim()).default([]),
  salaryRange: z.string().trim().max(100).optional().or(z.literal('')),
  applicationUrl: z
    .string({ required_error: 'Application URL or contact email is required' })
    .trim()
    .min(3, 'Application URL or email must be at least 3 characters'),
  expiresAt: z
    .string({ required_error: 'Expiration date is required' })
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'Must be a valid date format (YYYY-MM-DD)')),
});

export const updateJobPostingSchema = z.object({
  title: z.string().trim().min(2).max(150).optional(),
  company: z.string().trim().min(2).max(100).optional(),
  location: z.string().trim().min(2).max(100).optional(),
  employmentType: z.nativeEnum(EmploymentType).optional(),
  description: z.string().trim().min(10).max(5000).optional(),
  requirements: z.array(z.string().trim()).optional(),
  salaryRange: z.string().trim().max(100).optional(),
  applicationUrl: z.string().trim().min(3).optional(),
  expiresAt: z
    .string()
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}/))
    .optional(),
  isActive: z.boolean().optional(),
});

export const queryJobsSchema = z.object({
  search: z.string().trim().optional(),
  employmentType: z.nativeEnum(EmploymentType).optional(),
  company: z.string().trim().optional(),
  location: z.string().trim().optional(),
  isActive: z.coerce.boolean().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateJobPostingInput = z.infer<typeof createJobPostingSchema>;
export type UpdateJobPostingInput = z.infer<typeof updateJobPostingSchema>;
export type QueryJobsInput = z.infer<typeof queryJobsSchema>;

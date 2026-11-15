import { z } from 'zod';
import { ProjectStatus, VerificationStatus } from '../../constants/teacher.js';

export const createResearchProjectSchema = z
  .object({
    title: z.string().min(3, 'Project title must be at least 3 characters').trim(),
    description: z.string().min(10, 'Description must be at least 10 characters').trim(),
    researchArea: z.string().min(2, 'Research area is required').trim(),
    role: z.string().min(2, 'Role in project is required').trim(),
    fundingOrganization: z.string().trim().optional(),
    startDate: z.string().datetime({ message: 'Valid start date is required' }),
    endDate: z.string().datetime({ message: 'Valid end date is required' }).optional(),
    status: z.nativeEnum(ProjectStatus).optional().default(ProjectStatus.ONGOING),
    projectUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.startDate) <= new Date(data.endDate);
      }
      return true;
    },
    {
      message: 'Project start date must be before or equal to end date',
      path: ['endDate'],
    }
  );

export const updateResearchProjectSchema = z
  .object({
    title: z.string().min(3).trim().optional(),
    description: z.string().min(10).trim().optional(),
    researchArea: z.string().min(2).trim().optional(),
    role: z.string().min(2).trim().optional(),
    fundingOrganization: z.string().trim().optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    status: z.nativeEnum(ProjectStatus).optional(),
    projectUrl: z.string().url().optional().or(z.literal('')),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.startDate) <= new Date(data.endDate);
      }
      return true;
    },
    {
      message: 'Project start date must be before or equal to end date',
      path: ['endDate'],
    }
  );

export const updateProjectStatusSchema = z.object({
  status: z.nativeEnum(ProjectStatus),
});

export const adminVerifyProjectSchema = z.object({
  verificationStatus: z.enum([VerificationStatus.VERIFIED, VerificationStatus.REJECTED]),
  verificationNotes: z.string().optional(),
});

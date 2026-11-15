import { z } from 'zod';
import { DegreeLevel } from '../../models/Program.js';
import { VerificationStatus } from '../../constants/teacher.js';

export const updateSupervisorAvailabilitySchema = z.object({
  isAvailableForSupervision: z.boolean().optional(),
  eligibleDegreeLevels: z.array(z.nativeEnum(DegreeLevel)).min(1, 'Select at least one eligible degree level').optional(),
  supervisionAreas: z.array(z.string().min(2).trim()).optional(),
  maximumSupervisionCapacity: z.number().int().min(1, 'Capacity must be at least 1').max(20, 'Capacity cannot exceed 20').optional(),
  preferredResearchTopics: z.array(z.string().min(2).trim()).optional(),
});

export const adminVerifySupervisorSchema = z.object({
  supervisorStatus: z.nativeEnum(VerificationStatus).optional(),
  isActive: z.boolean().optional(),
  verificationNotes: z.string().optional(),
});

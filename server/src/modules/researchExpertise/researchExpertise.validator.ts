import { z } from 'zod';
import { ProficiencyLevel } from '../../constants/teacher.js';

export const createResearchExpertiseSchema = z.object({
  expertiseName: z.string().min(2, 'Expertise name must be at least 2 characters').trim(),
  category: z.string().min(2, 'Category must be at least 2 characters').trim(),
  description: z.string().max(1000, 'Description cannot exceed 1000 characters').optional(),
  proficiencyLevel: z.nativeEnum(ProficiencyLevel).optional().default(ProficiencyLevel.INTERMEDIATE),
  researchKeywords: z.array(z.string().trim()).optional().default([]),
});

export const updateResearchExpertiseSchema = createResearchExpertiseSchema.partial();

import { z } from 'zod';

export const updateUniversitySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'University name must be at least 2 characters')
    .max(150, 'University name cannot exceed 150 characters')
    .optional(),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(2, 'Code must be at least 2 characters')
    .max(12, 'Code cannot exceed 12 characters')
    .optional(),
  domain: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, 'Domain must be at least 3 characters')
    .optional(),
  address: z.string().trim().max(250).optional(),
  contactEmail: z.string().trim().toLowerCase().email().optional(),
  phoneNumber: z.string().trim().max(30).optional(),
  isActive: z.boolean().optional(),
});

export type UpdateUniversityInput = z.infer<typeof updateUniversitySchema>;

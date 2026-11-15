import { z } from 'zod';
import { PublicationType, VerificationStatus } from '../../constants/teacher.js';

export const createResearchPublicationSchema = z.object({
  title: z.string().min(3, 'Publication title must be at least 3 characters').trim(),
  publicationType: z.nativeEnum(PublicationType),
  journalOrConference: z.string().min(2, 'Journal or conference name is required').trim(),
  publisher: z.string().trim().optional(),
  publicationYear: z
    .number()
    .int()
    .min(1950, 'Year must be after 1950')
    .max(new Date().getFullYear() + 2, 'Year cannot be in the distant future'),
  doi: z
    .string()
    .regex(/^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/, 'Invalid DOI format (must begin with 10.xxxx/)')
    .optional()
    .or(z.literal('')),
  publicationUrl: z
    .string()
    .url('Must be a valid URL')
    .refine((val) => val.startsWith('http://') || val.startsWith('https://'), {
      message: 'URL must start with http:// or https://',
    })
    .optional()
    .or(z.literal('')),
  authors: z
    .array(z.string().min(2, 'Author name must be at least 2 characters').trim())
    .min(1, 'At least one author is required'),
  abstract: z.string().max(5000, 'Abstract cannot exceed 5000 characters').optional(),
});

export const updateResearchPublicationSchema = createResearchPublicationSchema.partial();

export const adminVerifyPublicationSchema = z.object({
  verificationStatus: z.enum([VerificationStatus.VERIFIED, VerificationStatus.REJECTED]),
  verificationNotes: z.string().optional(),
});

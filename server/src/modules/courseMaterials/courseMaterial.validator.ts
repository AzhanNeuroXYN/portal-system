import { z } from 'zod';
import { MaterialType } from '../../models/CourseMaterial.js';

export const createMaterialSchema = z.object({
  courseId: z
    .string({ required_error: 'Course ID is required' })
    .min(1, 'Please specify the course for this material'),
  title: z
    .string({ required_error: 'Material title is required' })
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title cannot exceed 200 characters'),
  description: z.string().trim().max(2000).optional(),
  materialType: z.nativeEnum(MaterialType, {
    errorMap: () => ({
      message: 'Material type must be DOCUMENT, SLIDES, VIDEO_LINK, or EXTERNAL_LINK',
    }),
  }),
  fileUrl: z
    .string({ required_error: 'File URL or external resource link is required' })
    .trim()
    .min(3, 'Resource link must be at least 3 characters'),
  isPublished: z.boolean().optional().default(true),
});

export const updateMaterialSchema = z.object({
  title: z.string().trim().min(3).max(200).optional(),
  description: z.string().trim().max(2000).optional(),
  materialType: z.nativeEnum(MaterialType).optional(),
  fileUrl: z.string().trim().min(3).optional(),
  isPublished: z.boolean().optional(),
});

export type CreateMaterialInput = z.infer<typeof createMaterialSchema>;
export type UpdateMaterialInput = z.infer<typeof updateMaterialSchema>;

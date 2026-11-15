import { z } from 'zod';
import { EnrollmentStatus } from '../../models/Enrollment.js';

export const createEnrollmentSchema = z.object({
  courseId: z
    .string({ required_error: 'Course ID is required' })
    .min(1, 'Please select a course to enroll in'),
  semesterId: z.string().trim().optional(),
});

export const updateEnrollmentStatusSchema = z.object({
  status: z.nativeEnum(EnrollmentStatus, {
    errorMap: () => ({
      message: 'Status must be ENROLLED, DROPPED, or COMPLETED',
    }),
  }),
});

export type CreateEnrollmentInput = z.infer<typeof createEnrollmentSchema>;
export type UpdateEnrollmentStatusInput = z.infer<typeof updateEnrollmentStatusSchema>;

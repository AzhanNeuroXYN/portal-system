import { z } from 'zod';
import { SemesterStatus } from '../../models/AcademicSemester.js';

export const createAcademicSemesterSchema = z
  .object({
    name: z
      .string({ required_error: 'Semester name is required (e.g., Spring, Fall, Summer)' })
      .trim()
      .min(2, 'Semester name must be at least 2 characters')
      .max(50, 'Semester name cannot exceed 50 characters'),
    academicYear: z
      .string({ required_error: 'Academic year is required (e.g., 2025-2026)' })
      .trim()
      .min(4, 'Academic year must be at least 4 characters')
      .max(20, 'Academic year cannot exceed 20 characters'),
    semesterNumber: z.number().int().min(1).max(14).optional(),
    startDate: z.coerce.date({ required_error: 'Semester start date is required' }),
    endDate: z.coerce.date({ required_error: 'Semester end date is required' }),
    registrationStartDate: z.coerce.date().optional(),
    registrationEndDate: z.coerce.date().optional(),
    status: z.nativeEnum(SemesterStatus).default(SemesterStatus.UPCOMING).optional(),
    isActive: z.boolean().default(true).optional(),
  })
  .refine((data) => data.startDate < data.endDate, {
    message: 'Semester start date must be strictly before end date',
    path: ['endDate'],
  })
  .refine(
    (data) => {
      if (data.registrationStartDate && data.registrationEndDate) {
        return data.registrationStartDate <= data.registrationEndDate;
      }
      return true;
    },
    {
      message: 'Registration start date must be on or before registration end date',
      path: ['registrationEndDate'],
    }
  )
  .refine(
    (data) => {
      if (data.registrationEndDate) {
        return data.registrationEndDate <= data.endDate;
      }
      return true;
    },
    {
      message: 'Registration end date cannot exceed the semester end date',
      path: ['registrationEndDate'],
    }
  );

export const updateAcademicSemesterSchema = z
  .object({
    name: z.string().trim().min(2).max(50).optional(),
    academicYear: z.string().trim().min(4).max(20).optional(),
    semesterNumber: z.number().int().min(1).max(14).optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    registrationStartDate: z.coerce.date().optional(),
    registrationEndDate: z.coerce.date().optional(),
    status: z.nativeEnum(SemesterStatus).optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.startDate < data.endDate;
      }
      return true;
    },
    {
      message: 'Semester start date must be strictly before end date',
      path: ['endDate'],
    }
  )
  .refine(
    (data) => {
      if (data.registrationStartDate && data.registrationEndDate) {
        return data.registrationStartDate <= data.registrationEndDate;
      }
      return true;
    },
    {
      message: 'Registration start date must be on or before registration end date',
      path: ['registrationEndDate'],
    }
  );

export const updateSemesterStatusSchema = z.object({
  status: z.nativeEnum(SemesterStatus, {
    required_error: 'Status is required (UPCOMING, ACTIVE, COMPLETED)',
  }),
  isActive: z.boolean().optional(),
});

export type CreateAcademicSemesterInput = z.infer<typeof createAcademicSemesterSchema>;
export type UpdateAcademicSemesterInput = z.infer<typeof updateAcademicSemesterSchema>;
export type UpdateSemesterStatusInput = z.infer<typeof updateSemesterStatusSchema>;

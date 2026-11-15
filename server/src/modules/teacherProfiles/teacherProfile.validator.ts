import { z } from 'zod';
import {
  VerificationStatus,
  EmploymentType,
  ProfileVisibility,
} from '../../constants/teacher.js';

const AcademicQualificationSchema = z.object({
  degreeTitle: z.string().min(2, 'Degree title must be at least 2 characters'),
  institution: z.string().min(2, 'Institution must be at least 2 characters'),
  fieldOfStudy: z.string().min(2, 'Field of study is required'),
  graduationYear: z
    .number()
    .int()
    .min(1950, 'Year must be after 1950')
    .max(new Date().getFullYear() + 5, 'Year cannot exceed next 5 years'),
  country: z.string().optional(),
});

export const createTeacherProfileSchema = z.object({
  departmentId: z.string().min(1, 'Department ID is required'),
  designation: z.string().min(2, 'Designation must be at least 2 characters'),
  employeeId: z.string().min(2, 'Employee ID must be at least 2 characters'),
  profilePhoto: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  professionalSummary: z.string().max(2000, 'Summary cannot exceed 2000 characters').optional(),
  academicQualifications: z.array(AcademicQualificationSchema).optional().default([]),
  yearsOfExperience: z.number().min(0, 'Experience cannot be negative').optional().default(0),
  employmentType: z.nativeEnum(EmploymentType).optional().default(EmploymentType.FULL_TIME),
  officeLocation: z.string().optional(),
  officeHours: z.string().optional(),
  contactEmail: z.string().email('Valid contact email is required'),
  contactNumber: z.string().optional(),
  personalWebsite: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  linkedInUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  googleScholarUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  orcidId: z.string().optional(),
  profileVisibility: z.nativeEnum(ProfileVisibility).optional().default(ProfileVisibility.CAMPUS_ONLY),
});

export const updateTeacherProfileSchema = createTeacherProfileSchema.partial().omit({
  employeeId: true, // Employee ID locked after initial setup or managed by Admin
});

export const adminVerifyProfileSchema = z.object({
  verificationStatus: z.enum([VerificationStatus.VERIFIED, VerificationStatus.REJECTED]),
  verificationNotes: z.string().optional(),
});

import { z } from 'zod';
import { Types } from 'mongoose';
import { ProposalStatus } from '../../models/FYPProposal.js';

const objectIdSchema = z.string().refine((val) => Types.ObjectId.isValid(val), {
  message: 'Invalid ObjectId format',
});

export const submitProposalSchema = z.object({
  targetTeacherId: objectIdSchema,
  departmentId: objectIdSchema.optional(),
  programId: objectIdSchema.optional(),
  academicSemesterId: objectIdSchema.optional(),
  title: z
    .string()
    .trim()
    .min(5, 'Proposal title must be at least 5 characters')
    .max(200, 'Proposal title cannot exceed 200 characters'),
  abstract: z
    .string()
    .trim()
    .min(20, 'Abstract must be at least 20 characters')
    .max(4000, 'Abstract cannot exceed 4000 characters'),
  objectives: z
    .string()
    .trim()
    .min(10, 'Objectives must be at least 10 characters')
    .max(3000, 'Objectives cannot exceed 3000 characters'),
  methodology: z
    .string()
    .trim()
    .min(10, 'Methodology must be at least 10 characters')
    .max(3000, 'Methodology cannot exceed 3000 characters'),
});

export const reviewProposalSchema = z
  .object({
    decision: z.enum(['ACCEPT', 'REJECT'], {
      errorMap: () => ({ message: "Decision must be either 'ACCEPT' or 'REJECT'" }),
    }),
    rejectionReason: z
      .string()
      .trim()
      .max(1000, 'Rejection reason cannot exceed 1000 characters')
      .optional(),
  })
  .refine(
    (data) => {
      if (data.decision === 'REJECT') {
        return !!data.rejectionReason && data.rejectionReason.length >= 5;
      }
      return true;
    },
    {
      message: 'A meaningful rejection reason of at least 5 characters is required when rejecting a proposal',
      path: ['rejectionReason'],
    }
  );

export const proposalQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.nativeEnum(ProposalStatus).optional(),
  departmentId: objectIdSchema.optional(),
  programId: objectIdSchema.optional(),
  targetTeacherId: objectIdSchema.optional(),
  search: z.string().trim().optional(),
});

export type SubmitProposalInput = z.infer<typeof submitProposalSchema>;
export type ReviewProposalInput = z.infer<typeof reviewProposalSchema>;
export type ProposalQueryInput = z.infer<typeof proposalQuerySchema>;

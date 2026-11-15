import { z } from 'zod';
import { VoucherStatus } from '../../models/FeeVoucher.js';

export const generateVouchersSchema = z.object({
  programId: z
    .string({ required_error: 'Degree program ID is required' })
    .min(1, 'Please select a degree program'),
  semesterId: z
    .string({ required_error: 'Academic semester ID is required' })
    .min(1, 'Please select an academic semester'),
  dueDate: z
    .string({ required_error: 'Due date is required' })
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'Must be a valid date format (YYYY-MM-DD)')),
  studentIds: z.array(z.string()).optional(),
});

export const recordPaymentSchema = z.object({
  paidAmount: z.number().min(0, 'Paid amount cannot be negative').optional(),
  paymentDate: z
    .string()
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}/))
    .optional(),
  paymentMethod: z.string().trim().max(50).optional(),
  bankReference: z.string().trim().max(100).optional(),
  remarks: z.string().trim().max(500).optional(),
});

export const queryVouchersSchema = z.object({
  status: z.nativeEnum(VoucherStatus).optional(),
  semesterId: z.string().optional(),
  programId: z.string().optional(),
  studentId: z.string().optional(),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type GenerateVouchersInput = z.infer<typeof generateVouchersSchema>;
export type RecordPaymentInput = z.infer<typeof recordPaymentSchema>;
export type QueryVouchersInput = z.infer<typeof queryVouchersSchema>;

import { z } from 'zod';

export const saveResultSchema = z.object({
  examId: z.string({ required_error: 'Exam ID is required' }).min(1),
  studentId: z.string({ required_error: 'Student ID is required' }).min(1),
  marksObtained: z
    .number({ required_error: 'Marks obtained is required' })
    .min(0, 'Marks obtained cannot be negative'),
  remarks: z.string().trim().max(500).optional(),
});

export const batchSaveResultsSchema = z.object({
  examId: z.string({ required_error: 'Exam ID is required' }).min(1),
  results: z
    .array(
      z.object({
        studentId: z.string().min(1, 'Student ID is required'),
        marksObtained: z.number().min(0, 'Marks cannot be negative'),
        remarks: z.string().trim().max(500).optional(),
      })
    )
    .min(1, 'At least one student result must be provided'),
});

export type SaveResultInput = z.infer<typeof saveResultSchema>;
export type BatchSaveResultsInput = z.infer<typeof batchSaveResultsSchema>;

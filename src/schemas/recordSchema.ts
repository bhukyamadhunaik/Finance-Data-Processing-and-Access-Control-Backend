import { z } from 'zod';

export const createRecordSchema = z.object({
  body: z.object({
    amount: z.number().positive(),
    category: z.string().min(1),
    type: z.enum(['INCOME', 'EXPENSE']),
    date: z.string().datetime().optional(), // ISO string, defaults to now in controller if empty
    notes: z.string().optional(),
  }),
});

export const updateRecordSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    amount: z.number().positive().optional(),
    category: z.string().min(1).optional(),
    type: z.enum(['INCOME', 'EXPENSE']).optional(),
    date: z.string().datetime().optional(),
    notes: z.string().optional(),
  }),
});

export const queryRecordSchema = z.object({
  query: z.object({
    type: z.enum(['INCOME', 'EXPENSE']).optional(),
    category: z.string().optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    page: z.string().regex(/^\d+$/).optional().transform(Number),
    limit: z.string().regex(/^\d+$/).optional().transform(Number),
  }),
});

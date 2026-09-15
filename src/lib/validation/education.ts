import { z } from 'zod';

const emptyToUndefined = (v: unknown) =>
  typeof v === 'string' && v.trim() === '' ? undefined : v;

export const educationSchema = z
  .object({
    institution: z.string().trim().min(1).max(200),
    degree: z.string().trim().min(1).max(200),
    field: z.string().trim().max(200).optional().or(z.literal('')),
    location: z.string().trim().max(200).optional().or(z.literal('')),
    start_date: z.string().optional().or(z.literal('')),
    end_date: z.string().optional().or(z.literal('')),
    description: z.string().trim().max(5000).optional().or(z.literal('')),
    institution_url: z.string().trim().url().optional().or(z.literal('')),
    logo_url: z.string().trim().url().optional().or(z.literal('')),
    display_order: z.coerce.number().int().min(0).max(999).default(0),
    gpa: z.preprocess(emptyToUndefined, z.coerce.number().min(0).max(10).optional()),
    gpa_scale: z.preprocess(
      emptyToUndefined,
      z.coerce.number().min(0.1).max(10).optional(),
    ),
  })
  .superRefine((data, ctx) => {
    if (data.gpa != null && data.gpa_scale != null && data.gpa > data.gpa_scale) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['gpa'],
        message: 'GPA cannot exceed scale',
      });
    }
  });

import { z } from 'zod';

export const educationSchema = z.object({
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
});

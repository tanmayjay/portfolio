import { z } from 'zod';

export const experienceSchema = z.object({
  company: z.string().trim().min(1).max(200),
  position: z.string().trim().min(1).max(200),
  employment_type: z.string().trim().max(50).optional().or(z.literal('')),
  location: z.string().trim().max(200).optional().or(z.literal('')),
  start_date: z.string().min(1),
  end_date: z.string().optional().or(z.literal('')),
  is_current: z.boolean().optional(),
  summary: z.string().trim().max(2000).optional().or(z.literal('')),
  description: z.string().trim().max(10000).optional().or(z.literal('')),
  company_url: z.string().trim().url().optional().or(z.literal('')),
  company_logo_url: z.string().trim().url().optional().or(z.literal('')),
  team_name: z.string().trim().max(200).optional().or(z.literal('')),
  team_url: z.string().trim().url().optional().or(z.literal('')),
  product_name: z.string().trim().max(200).optional().or(z.literal('')),
  product_url: z.string().trim().url().optional().or(z.literal('')),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
});

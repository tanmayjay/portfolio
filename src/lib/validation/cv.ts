import { z } from 'zod';

export const cvSchema = z.object({
  title: z.string().trim().min(1).max(200),
  subtitle: z.string().trim().max(200).optional().or(z.literal('')),
  professional_summary: z.string().trim().max(2000).optional().or(z.literal('')),
  pdf_storage_path: z.string().trim().max(500).optional().or(z.literal('')),
  pdf_url: z.string().trim().url().optional().or(z.literal('')),
  seo_title: z.string().trim().max(200).optional().or(z.literal('')),
  seo_description: z.string().trim().max(300).optional().or(z.literal('')),
  is_indexable: z.boolean().optional(),
});

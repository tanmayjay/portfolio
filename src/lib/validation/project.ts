import { z } from 'zod';

export const projectSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'lowercase alphanumeric + hyphens only'),
  card_filename: z
    .string()
    .trim()
    .max(80)
    .regex(/^[a-zA-Z0-9._-]+$/, 'e.g. saas.ts')
    .optional()
    .or(z.literal('')),
  show_image: z.boolean().optional(),
  short_description: z.string().trim().max(500).optional().or(z.literal('')),
  description: z.string().trim().max(10000).optional().or(z.literal('')),
  image_url: z.string().trim().url().optional().or(z.literal('')),
  github_url: z.string().trim().url().optional().or(z.literal('')),
  live_url: z.string().trim().url().optional().or(z.literal('')),
  project_url: z.string().trim().url().optional().or(z.literal('')),
  associated_with: z.string().trim().max(200).optional().or(z.literal('')),
  status: z.string().trim().max(20).optional().or(z.literal('')),
  is_featured: z.boolean().optional(),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
});

import { z } from 'zod';

export const postSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  card_filename: z
    .string()
    .trim()
    .max(80)
    .regex(/^[a-zA-Z0-9._-]+$/, 'e.g. saas.ts')
    .optional()
    .or(z.literal('')),
  show_image: z.boolean().optional(),
  excerpt: z.string().trim().max(500).optional().or(z.literal('')),
  content: z.string().trim().max(100000).optional().or(z.literal('')),
  featured_image_url: z.string().trim().url().optional().or(z.literal('')),
  status: z.enum(['draft', 'published', 'archived']),
  seo_title: z.string().trim().max(200).optional().or(z.literal('')),
  seo_description: z.string().trim().max(300).optional().or(z.literal('')),
  og_image_url: z.string().trim().url().optional().or(z.literal('')),
  canonical_url: z.string().trim().url().optional().or(z.literal('')),
  category_ids: z.array(z.string().uuid()).optional().default([]),
  tag_ids: z.array(z.string().uuid()).optional().default([]),
});

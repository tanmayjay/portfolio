import { z } from 'zod';

const logoField = z
  .string()
  .trim()
  .max(500)
  .optional()
  .or(z.literal(''))
  .refine((v) => !v || v.startsWith('/') || /^https?:\/\/.+/.test(v), {
    message: 'Logo must be a full URL or a site path like /logo.svg.',
  });

export const siteSchema = z.object({
  site_name: z.string().trim().min(1).max(100),
  site_description: z.string().trim().max(500).optional().or(z.literal('')),
  default_seo_title: z.string().trim().max(200).optional().or(z.literal('')),
  default_seo_description: z.string().trim().max(300).optional().or(z.literal('')),
  default_og_image_url: z.string().trim().url().optional().or(z.literal('')),
  favicon_url: z.string().trim().url().optional().or(z.literal('')),
  logo_url: logoField,
  header_brand_mode: z.enum(['logo', 'name', 'both']),
});

import { z } from 'zod';

import { TITLE_FONT_KEYS } from '@/lib/brand/title-fonts';

const imageUrlField = (message: string) =>
  z
    .string()
    .trim()
    .max(500)
    .optional()
    .or(z.literal(''))
    .refine((v) => !v || v.startsWith('/') || /^https?:\/\/.+/.test(v), {
      message,
    });

const logoField = imageUrlField('Logo must be a full URL or a site path like /logo.svg.');

export const siteSchema = z.object({
  site_name: z.string().trim().min(1).max(100),
  site_description: z.string().trim().max(500).optional().or(z.literal('')),
  default_seo_title: z.string().trim().max(200).optional().or(z.literal('')),
  default_seo_description: z.string().trim().max(300).optional().or(z.literal('')),
  default_og_image_url: z.string().trim().url().optional().or(z.literal('')),
  favicon_url: imageUrlField('Favicon must be a full URL or a site path like /favicon.svg.'),
  logo_url: logoField,
  header_brand_mode: z.enum(['logo', 'name', 'both']),
  header_title_font: z.enum(TITLE_FONT_KEYS),
  cover_image_url: imageUrlField('Cover image must be a full URL or a site path.'),
  cover_image_storage_path: z.string().trim().max(500).optional().or(z.literal('')),
  show_cover: z.coerce.boolean(),
  hero_quotes: z.array(z.string().trim().min(1).max(200)).max(10).optional().default([]),
  terminal_user: z.string().trim().max(60).optional().or(z.literal('')),
  terminal_commands: z
    .array(
      z.object({
        cmd: z.string().trim().min(1).max(120),
        out: z.string().trim().min(1).max(300),
      }),
    )
    .max(8)
    .optional()
    .default([]),
  show_terminal: z.coerce.boolean(),
});

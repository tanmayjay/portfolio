import { z } from 'zod';

export const productSchema = z.object({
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
  description: z.string().trim().max(5000).optional().or(z.literal('')),
  image_url: z.string().trim().url().optional().or(z.literal('')),
  cta_label: z.string().trim().max(100).optional().or(z.literal('')),
  cta_url: z
    .string()
    .trim()
    .max(2048)
    .refine(
      (v) => {
        if (!v) return true;
        if (v.startsWith('/')) return true;
        if (v.startsWith('#')) return true;
        try {
          const u = new URL(v);
          return u.protocol === 'http:' || u.protocol === 'https:';
        } catch {
          return false;
        }
      },
      {
        message:
          'Must be a full https:// URL, or a site path like /contact?service=slug or #section',
      },
    )
    .optional()
    .or(z.literal('')),
  is_featured: z.boolean().optional(),
  status: z.enum(['beta', 'live', 'sunset']),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
});

import { z } from 'zod';

export const categorySchema = z.object({
  name: z.string().trim().min(1).max(100),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'lowercase alphanumeric + hyphens only'),
  description: z.string().trim().max(500).optional().or(z.literal('')),
});

import { z } from 'zod';

export const skillSchema = z.object({
  name: z.string().trim().min(1).max(100),
  category: z.enum([
    'languages',
    'frontend',
    'backend',
    'wordpress',
    'databases',
    'architecture',
    'integration',
    'performance',
    'testing',
    'devops',
    'ai',
  ]),
  icon: z.string().trim().max(200).optional().or(z.literal('')),
  description: z.string().trim().max(500).optional().or(z.literal('')),
  years_experience: z.coerce.number().min(0).max(50).optional().or(z.literal('')),
  is_featured: z.boolean().optional(),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
});

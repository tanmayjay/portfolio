import { z } from 'zod';

export const navigationSchema = z.object({
  label: z.string().trim().min(1).max(50),
  href: z.string().trim().min(1).max(200),
  item_type: z.enum(['route', 'anchor', 'external']),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
  is_visible: z.boolean().optional(),
  open_in_new_tab: z.boolean().optional(),
});

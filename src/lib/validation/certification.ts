import { z } from 'zod';

export const certificationSchema = z.object({
  name: z.string().trim().min(1).max(200),
  issuer: z.string().trim().max(200).optional().or(z.literal('')),
  issue_date: z.string().optional().or(z.literal('')),
  expiry_date: z.string().optional().or(z.literal('')),
  credential_url: z.string().trim().url().optional().or(z.literal('')),
  credential_id: z.string().trim().max(200).optional().or(z.literal('')),
  description: z.string().trim().max(2000).optional().or(z.literal('')),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
});

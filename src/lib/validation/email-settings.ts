import { z } from 'zod';

const optionalEmail = z
  .string()
  .trim()
  .max(255)
  .optional()
  .or(z.literal(''))
  .refine((v) => !v || /.+@.+\..+/.test(v), { message: 'Invalid email address.' });

export const emailSettingsSchema = z.object({
  enabled: z.boolean(),
  smtp_host: z.string().trim().max(255),
  smtp_port: z.coerce.number().int().min(1).max(65535),
  smtp_user: z.string().trim().max(255),
  smtp_pass: z.string().max(500),
  smtp_secure: z.boolean(),
  from_email: optionalEmail,
  from_name: z.string().trim().max(100),
  notify_email: optionalEmail,
});

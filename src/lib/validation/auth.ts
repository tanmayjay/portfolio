import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(1).max(256),
  redirectTo: z
    .string()
    .optional()
    .refine((v) => !v || v.startsWith('/admin'), {
      message: 'Invalid redirect target',
    }),
});

export const passwordResetRequestSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
});

export const passwordUpdateSchema = z
  .object({
    password: z.string().min(8).max(256),
    confirmPassword: z.string().min(8).max(256),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

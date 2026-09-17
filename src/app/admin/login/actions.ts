'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { checkRateLimit, clearAttempts, recordFailedAttempt } from '@/lib/auth/rate-limit';
import { createClient } from '@/lib/supabase/server';
import { loginSchema } from '@/lib/validation/auth';
import type { FormErrorState } from '@/lib/validation/form-error';

export type LoginState = FormErrorState;

async function clientIp(): Promise<string> {
  const value = (await headers()).get('x-forwarded-for');
  return value?.split(',')[0]?.trim() || 'unknown';
}

export async function loginAction(prevState: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    redirectTo: formData.get('redirectTo') || undefined,
  });

  if (!parsed.success) {
    return { error: 'Enter a valid email and password.' };
  }

  const { email, password, redirectTo } = parsed.data;
  const rateLimitKey = `login:${await clientIp()}`;

  if (!checkRateLimit(rateLimitKey)) {
    return { error: 'Too many attempts. Try again in a minute.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    recordFailedAttempt(rateLimitKey);
    // Generic message — do not reveal whether the email exists.
    return { error: 'Invalid email or password.' };
  }

  clearAttempts(rateLimitKey);
  redirect(redirectTo || '/admin');
}

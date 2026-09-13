'use server';

import { createClient } from '@/lib/supabase/server';
import { passwordResetRequestSchema } from '@/lib/validation/auth';

export type ResetRequestState = {
  message: string | null;
};

export async function requestPasswordResetAction(
  prevState: ResetRequestState,
  formData: FormData,
): Promise<ResetRequestState> {
  const parsed = passwordResetRequestSchema.safeParse({ email: formData.get('email') });

  // Generic response either way — do not reveal whether the email exists.
  const generic = 'If an account exists for that email, a reset link was sent.';

  if (!parsed.success) {
    return { message: generic };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl}/auth/callback?next=/admin/update-password`,
  });

  return { message: generic };
}

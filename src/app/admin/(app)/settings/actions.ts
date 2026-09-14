'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { siteSchema } from '@/lib/validation/site';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

export async function updateSiteAction(prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const raw = {
    site_name: formData.get('site_name'),
    site_description: formData.get('site_description'),
    default_seo_title: formData.get('default_seo_title'),
    default_seo_description: formData.get('default_seo_description'),
    default_og_image_url: formData.get('default_og_image_url'),
    favicon_url: formData.get('favicon_url'),
  };
  const parsed = siteSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from('site_settings')
    .select('id')
    .limit(1)
    .maybeSingle();
  const payload = {
    site_name: parsed.data.site_name,
    site_description: toNull(parsed.data.site_description),
    default_seo_title: toNull(parsed.data.default_seo_title),
    default_seo_description: toNull(parsed.data.default_seo_description),
    default_og_image_url: toNull(parsed.data.default_og_image_url),
    favicon_url: toNull(parsed.data.favicon_url),
  };
  if (existing) {
    const { error } = await supabase.from('site_settings').update(payload).eq('id', existing.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from('site_settings').insert(payload);
    if (error) return { error: error.message };
  }
  revalidatePath('/');
  revalidatePath('/admin/settings');
  redirect('/admin/settings');
}

export type AdminPasswordState = { error: string | null; success: string | null };

export async function updateAdminPasswordAction(
  prevState: AdminPasswordState,
  formData: FormData,
): Promise<AdminPasswordState> {
  const user = await requireAdmin();
  void prevState;
  // Require current password for direct update; verify before allowing change.
  const { z } = await import('zod');
  const adminChangeSchema = z
    .object({
      currentPassword: z.string().min(1, 'Current password is required.'),
      password: z.string().min(8, 'New password must be at least 8 characters.').max(256),
      confirmPassword: z.string().min(8).max(256),
    })
    .refine((v) => v.password === v.confirmPassword, {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    });
  const parsed = adminChangeSchema.safeParse({
    currentPassword: formData.get('currentPassword'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? 'Invalid password.', success: null };
  if (!user.email) return { error: 'Admin email missing.', success: null };
  const supabase = await createClient();
  // Verify current password by re-authenticating.
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.currentPassword,
  });
  if (signInError) return { error: 'Current password is incorrect.', success: null };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.message, success: null };
  return { error: null, success: `Password updated for ${user.email ?? 'your account'}.` };
}

export type AdminResetLinkState = { message: string | null };

export async function requestAdminPasswordResetAction(
  prevState: AdminResetLinkState,
  formData: FormData,
): Promise<AdminResetLinkState> {
  const user = await requireAdmin();
  void prevState;
  void formData;
  const email = user.email;
  if (!email) return { message: 'No email on this admin account.' };
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/callback?next=/admin/update-password`,
  });
  return { message: `If an account exists for ${email}, a reset link was sent.` };
}

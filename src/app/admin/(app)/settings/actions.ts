'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { emailSettingsSchema } from '@/lib/validation/email-settings';
import { siteSchema } from '@/lib/validation/site';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

export async function updateSiteAction(prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const heroQuotesRaw = formData.get('hero_quotes');
  const heroQuotes =
    typeof heroQuotesRaw === 'string'
      ? heroQuotesRaw
          .split('\n')
          .map((q) => q.trim())
          .filter(Boolean)
          .slice(0, 10)
      : [];
  const terminalCommandsRaw = formData.get('terminal_commands');
  let terminalCommands: unknown = [];
  if (typeof terminalCommandsRaw === 'string' && terminalCommandsRaw.trim()) {
    try {
      const parsed = JSON.parse(terminalCommandsRaw);
      // Drop blank rows so a half-filled editor row can't fail the whole save.
      terminalCommands = Array.isArray(parsed)
        ? parsed
            .filter(
              (r): r is { cmd: unknown; out: unknown } =>
                !!r && typeof r === 'object' && 'cmd' in r && 'out' in r,
            )
            .map((r) => ({
              cmd: typeof r.cmd === 'string' ? r.cmd.trim() : '',
              out: typeof r.out === 'string' ? r.out.trim() : '',
            }))
            .filter((r) => r.cmd && r.out)
            .slice(0, 8)
        : [];
    } catch {
      terminalCommands = [];
    }
  }
  const raw = {
    site_name: formData.get('site_name'),
    site_description: formData.get('site_description'),
    default_seo_title: formData.get('default_seo_title'),
    default_seo_description: formData.get('default_seo_description'),
    default_og_image_url: formData.get('default_og_image_url'),
    favicon_url: formData.get('favicon_url'),
    logo_url: formData.get('logo_url'),
    header_brand_mode: formData.get('header_brand_mode'),
    header_title_font: formData.get('header_title_font'),
    cover_image_url: formData.get('cover_image_url'),
    cover_image_storage_path: formData.get('cover_image_storage_path'),
    show_cover: formData.get('show_cover') === 'on',
    hero_quotes: heroQuotes,
    terminal_user: formData.get('terminal_user'),
    terminal_commands: terminalCommands,
    show_terminal: formData.get('show_terminal') === 'on',
  };
  const parsed = siteSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from('site_settings')
    .select('id')
    .limit(1)
    .maybeSingle();
  const fullPayload = {
    site_name: parsed.data.site_name,
    site_description: toNull(parsed.data.site_description),
    default_seo_title: toNull(parsed.data.default_seo_title),
    default_seo_description: toNull(parsed.data.default_seo_description),
    default_og_image_url: toNull(parsed.data.default_og_image_url),
    favicon_url: toNull(parsed.data.favicon_url),
    logo_url: toNull(parsed.data.logo_url),
    header_brand_mode: parsed.data.header_brand_mode,
    header_title_font: parsed.data.header_title_font,
    cover_image_url: toNull(parsed.data.cover_image_url),
    cover_image_storage_path: toNull(parsed.data.cover_image_storage_path),
    show_cover: parsed.data.show_cover,
    hero_quotes: parsed.data.hero_quotes.length > 0 ? parsed.data.hero_quotes : null,
    terminal_user: toNull(parsed.data.terminal_user),
    terminal_commands:
      parsed.data.terminal_commands.length > 0 ? parsed.data.terminal_commands : null,
    show_terminal: parsed.data.show_terminal,
  };
  type SitePayload = typeof fullPayload;
  async function persist(payload: SitePayload | Partial<SitePayload>) {
    if (existing) {
      return (await supabase.from('site_settings').update(payload).eq('id', existing.id)).error;
    }
    return (await supabase.from('site_settings').insert(payload)).error;
  }
  // Progressive fallback for DBs older than the squashed schema.
  // PostgREST names exactly one missing column per attempt, so
  // strip only that column and retry — never discard columns that exist.
  // (Stripping everything here once silently discarded cover changes on every
  // save when any single new column was missing.)
  let payload: SitePayload | Partial<SitePayload> = fullPayload;
  const dropped: string[] = [];
  let error: { message: string } | null = null;
  for (let attempt = 0; attempt < 10; attempt++) {
    error = await persist(payload);
    if (!error) break;
    const missing = error.message.match(/Could not find the '([^']+)' column/i)?.[1];
    if (!missing || !(missing in payload)) {
      return { error: error.message };
    }
    dropped.push(missing);
    const { [missing]: _dropped, ...rest } = payload as Record<string, unknown>;
    void _dropped;
    payload = rest as Partial<SitePayload>;
  }
  if (error) return { error: error.message };
  // The save succeeded, but if user-supplied values were dropped because
  // their columns don't exist yet, say so instead of pretending all saved.
  // (show_cover/show_terminal excluded: boolean true is the default,
  // indistinguishable from untouched.)
  const dirtyDropped = dropped.filter((col) => {
    if (col === 'show_cover' || col === 'show_terminal') return false;
    const v = (parsed.data as Record<string, unknown>)[col];
    if (Array.isArray(v)) return v.length > 0;
    if (typeof v === 'string') return v.trim().length > 0;
    return v !== undefined && v !== null && v !== false;
  });
  if (dirtyDropped.length > 0) {
    return {
      error: `Saved, except ${dirtyDropped.join(', ')} — the database is missing those columns. Apply the latest supabase/migrations, then save again.`,
    };
  }
  revalidatePath('/');
  revalidatePath('/admin/settings');
  redirect('/admin/settings');
}

export type EmailSettingsState = { error: string | null; success: string | null };

export async function updateEmailAction(
  prevState: EmailSettingsState,
  formData: FormData,
): Promise<EmailSettingsState> {
  await requireAdmin();
  void prevState;
  const parsed = emailSettingsSchema.safeParse({
    enabled: formData.get('enabled') === 'on',
    smtp_host: formData.get('smtp_host'),
    smtp_port: formData.get('smtp_port'),
    smtp_user: formData.get('smtp_user'),
    smtp_pass: formData.get('smtp_pass'),
    smtp_secure: formData.get('smtp_secure') === 'on',
    from_email: formData.get('from_email'),
    from_name: formData.get('from_name'),
    notify_email: formData.get('notify_email'),
  });
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? 'Invalid input.', success: null };
  if (parsed.data.enabled && !parsed.data.notify_email) {
    return { error: 'Notify email is required when email sending is enabled.', success: null };
  }
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from('email_settings')
    .select('id, smtp_pass')
    .limit(1)
    .maybeSingle();
  const toNull = (v: string | undefined): string | null => {
    const t = v?.trim();
    return !t ? null : t;
  };
  const payload = {
    enabled: parsed.data.enabled,
    smtp_host: toNull(parsed.data.smtp_host),
    smtp_port: parsed.data.smtp_port,
    smtp_user: toNull(parsed.data.smtp_user),
    // Blank password field keeps the saved value (browser never echoes it back usefully).
    smtp_pass:
      parsed.data.smtp_pass && parsed.data.smtp_pass.length > 0
        ? parsed.data.smtp_pass
        : (existing?.smtp_pass ?? null),
    smtp_secure: parsed.data.smtp_secure,
    from_email: toNull(parsed.data.from_email),
    from_name: toNull(parsed.data.from_name),
    notify_email: toNull(parsed.data.notify_email),
  };
  const error = existing
    ? (await supabase.from('email_settings').update(payload).eq('id', existing.id)).error
    : (await supabase.from('email_settings').insert(payload)).error;
  if (error) {
    if (/email_settings|schema cache/i.test(error.message)) {
      return {
        error:
          'Email settings table missing — apply supabase/migrations/011_email_settings.sql, then save again.',
        success: null,
      };
    }
    return { error: error.message, success: null };
  }
  revalidatePath('/admin/settings');
  return { error: null, success: 'Email settings saved.' };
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

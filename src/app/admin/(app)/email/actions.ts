'use server';

import { revalidatePath } from 'next/cache';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { zodFormError, type FormErrorState } from '@/lib/validation/form-error';
import { emailSettingsSchema } from '@/lib/validation/email-settings';

export type EmailSettingsState = FormErrorState & {
  success: string | null;
};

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
  if (!parsed.success) return { ...zodFormError(parsed.error, 'Invalid input.'), success: null };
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
  revalidatePath('/admin/email');
  return { error: null, success: 'Email settings saved.' };
}

import nodemailer from 'nodemailer';

import { createServiceRoleClient } from '@/lib/supabase/server';
import type { Tables } from '@/types/database';

type EmailSettings = Tables<'email_settings'>;

export type ContactNotification = {
  name: string;
  email: string;
  subject: string | null;
  message: string;
};

async function getEmailSettings(): Promise<EmailSettings | null> {
  try {
    const supabase = await createServiceRoleClient();
    const { data, error } = await supabase
      .from('email_settings')
      .select('*')
      .limit(1)
      .maybeSingle();
    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}

/**
 * Send a contact-form notification email via the admin-configured SMTP
 * settings. Never throws — returns sent:false when disabled,
 * unconfigured, or on transport failure. DB insert is the source of
 * truth; email is best-effort so a mail outage can't break the form.
 */
export async function sendContactNotification(
  input: ContactNotification,
): Promise<{ sent: boolean; reason?: string }> {
  const settings = await getEmailSettings();
  if (!settings?.enabled) return { sent: false, reason: 'disabled' };
  if (!settings.smtp_host || !settings.notify_email || !settings.from_email) {
    return { sent: false, reason: 'unconfigured' };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: settings.smtp_host,
      port: settings.smtp_port,
      secure: settings.smtp_secure,
      auth:
        settings.smtp_user && settings.smtp_pass
          ? { user: settings.smtp_user, pass: settings.smtp_pass }
          : undefined,
    });

    const from = settings.from_name
      ? `${settings.from_name} <${settings.from_email}>`
      : settings.from_email;

    await transporter.sendMail({
      from,
      to: settings.notify_email,
      replyTo: `${input.name} <${input.email}>`,
      subject: input.subject
        ? `[Contact] ${input.subject}`
        : `[Contact] New message from ${input.name}`,
      text: `Name: ${input.name}\nEmail: ${input.email}\nSubject: ${input.subject ?? '—'}\n\n${input.message}`,
    });
    return { sent: true };
  } catch (error) {
    console.error('Contact notification email failed:', error);
    return { sent: false, reason: 'transport-error' };
  }
}

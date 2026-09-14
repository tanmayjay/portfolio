'use server';

import { headers } from 'next/headers';

import { checkContactRateLimit, recordContactAttempt } from '@/lib/contact/rate-limit';
import { sendContactNotification } from '@/lib/email/mailer';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { contactSchema } from '@/lib/validation/contact';

export type ContactState = { success: boolean; error: string | null };

async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

export async function submitContactAction(
  prevState: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const raw = {
    name: formData.get('name'),
    email: formData.get('email'),
    subject: formData.get('subject'),
    message: formData.get('message'),
    website: formData.get('website'),
  };
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  }
  if (parsed.data.website) {
    // Honeypot filled — silently succeed to not reveal detection
    return { success: true, error: null };
  }

  const ip = await clientIp();
  const key = `contact:${ip}`;
  if (!checkContactRateLimit(key)) {
    return { success: false, error: 'Too many messages. Try again later.' };
  }

  const supabase = await createServiceRoleClient();
  const { error } = await supabase.from('contact_messages').insert({
    name: parsed.data.name,
    email: parsed.data.email,
    subject:
      parsed.data.subject && parsed.data.subject.trim() !== '' ? parsed.data.subject.trim() : null,
    message: parsed.data.message,
    status: 'new',
  });

  if (error) return { success: false, error: 'Could not send message. Try again.' };
  recordContactAttempt(key);

  // Best-effort notification — a mail outage must never fail the submission.
  const subject =
    parsed.data.subject && parsed.data.subject.trim() !== '' ? parsed.data.subject.trim() : null;
  await sendContactNotification({
    name: parsed.data.name,
    email: parsed.data.email,
    subject,
    message: parsed.data.message,
  });

  return { success: true, error: null };
}

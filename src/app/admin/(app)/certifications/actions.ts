'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { certificationSchema } from '@/lib/validation/certification';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

export async function createCertificationAction(prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const raw = {
    name: formData.get('name'),
    issuer: formData.get('issuer'),
    issue_date: formData.get('issue_date'),
    expiry_date: formData.get('expiry_date'),
    credential_url: formData.get('credential_url'),
    credential_id: formData.get('credential_id'),
    description: formData.get('description'),
    display_order: formData.get('display_order'),
  };
  const parsed = certificationSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from('certifications').insert({
    name: d.name,
    issuer: toNull(d.issuer),
    issue_date: toNull(d.issue_date),
    expiry_date: toNull(d.expiry_date),
    credential_url: toNull(d.credential_url),
    credential_id: toNull(d.credential_id),
    description: toNull(d.description),
    display_order: d.display_order,
  });
  if (error) return { error: error.message };
  revalidatePath('/admin/certifications');
  redirect('/admin/certifications');
}

export async function updateCertificationAction(id: string, prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const raw = {
    name: formData.get('name'),
    issuer: formData.get('issuer'),
    issue_date: formData.get('issue_date'),
    expiry_date: formData.get('expiry_date'),
    credential_url: formData.get('credential_url'),
    credential_id: formData.get('credential_id'),
    description: formData.get('description'),
    display_order: formData.get('display_order'),
  };
  const parsed = certificationSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase
    .from('certifications')
    .update({
      name: d.name,
      issuer: toNull(d.issuer),
      issue_date: toNull(d.issue_date),
      expiry_date: toNull(d.expiry_date),
      credential_url: toNull(d.credential_url),
      credential_id: toNull(d.credential_id),
      description: toNull(d.description),
      display_order: d.display_order,
    })
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/certifications');
  redirect('/admin/certifications');
}

export async function deleteCertificationAction(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from('certifications').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/admin/certifications');
}

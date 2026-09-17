'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { certificationSchema } from '@/lib/validation/certification';
import { zodFormError, type FormErrorState } from '@/lib/validation/form-error';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

export async function createCertificationAction(prevState: FormErrorState, formData: FormData) {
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
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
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

export async function updateCertificationAction(
  id: string,
  prevState: FormErrorState,
  formData: FormData,
) {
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
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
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

export async function bulkCertificationsAction(formData: FormData) {
  await requireAdmin();
  let ids: string[] = [];
  try {
    const arr = JSON.parse(String(formData.get('ids') ?? '[]'));
    if (Array.isArray(arr)) {
      ids = arr.filter((v): v is string => typeof v === 'string' && v.length > 0).slice(0, 100);
    }
  } catch {
    ids = [];
  }
  if (ids.length === 0) return;
  if (String(formData.get('op') ?? '') !== 'delete') throw new Error('Invalid bulk action.');
  const supabase = await createClient();
  const { error } = await supabase.from('certifications').delete().in('id', ids);
  if (error) throw new Error(error.message);
  revalidatePath('/admin/certifications');
}

/** Inline quick edit for name/issuer from the list table. */
export async function quickUpdateCertificationAction(
  id: string,
  field: string,
  value: string,
): Promise<FormErrorState> {
  await requireAdmin();
  if (field !== 'name' && field !== 'issuer') return { error: 'Invalid field.' };
  const clean = value.trim();
  if (field === 'name' && !clean) return { error: 'Name is required.' };
  if (clean.length > 200) return { error: 'Value is too long.' };
  const supabase = await createClient();
  const payload = field === 'name' ? { name: clean } : { issuer: clean === '' ? null : clean };
  const { error } = await supabase.from('certifications').update(payload).eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/certifications');
  return { error: null };
}

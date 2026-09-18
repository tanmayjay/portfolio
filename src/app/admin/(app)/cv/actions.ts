'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { zodFormError, type FormErrorState } from '@/lib/validation/form-error';
import { cvSchema } from '@/lib/validation/cv';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

export async function updateCvAction(prevState: FormErrorState, formData: FormData) {
  await requireAdmin();
  const raw = {
    title: formData.get('title'),
    subtitle: formData.get('subtitle'),
    professional_summary: formData.get('professional_summary'),
    pdf_storage_path: formData.get('pdf_storage_path'),
    pdf_url: formData.get('pdf_url'),
    seo_title: formData.get('seo_title'),
    seo_description: formData.get('seo_description'),
    is_indexable: formData.get('is_indexable') === 'on',
  };
  const parsed = cvSchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const supabase = await createClient();
  const { data: existing } = await supabase.from('cv_settings').select('id').limit(1).maybeSingle();
  const payload = {
    title: parsed.data.title,
    subtitle: toNull(parsed.data.subtitle),
    professional_summary: toNull(parsed.data.professional_summary),
    pdf_storage_path: toNull(parsed.data.pdf_storage_path),
    pdf_url: toNull(parsed.data.pdf_url),
    seo_title: toNull(parsed.data.seo_title),
    seo_description: toNull(parsed.data.seo_description),
    is_indexable: !!parsed.data.is_indexable,
  };
  if (existing) {
    const { error } = await supabase.from('cv_settings').update(payload).eq('id', existing.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from('cv_settings').insert(payload);
    if (error) return { error: error.message };
  }
  revalidatePath('/cv');
  revalidatePath('/admin/cv');
  redirect('/admin/cv');
}

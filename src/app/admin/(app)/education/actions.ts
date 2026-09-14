'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { educationSchema } from '@/lib/validation/education';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

export async function createEducationAction(
  prevState: { error: string | null },
  formData: FormData,
) {
  await requireAdmin();
  const raw = {
    institution: formData.get('institution'),
    degree: formData.get('degree'),
    field: formData.get('field'),
    location: formData.get('location'),
    start_date: formData.get('start_date'),
    end_date: formData.get('end_date'),
    description: formData.get('description'),
    institution_url: formData.get('institution_url'),
    logo_url: formData.get('logo_url'),
    display_order: formData.get('display_order'),
  };
  const parsed = educationSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from('education').insert({
    institution: d.institution,
    degree: d.degree,
    field: toNull(d.field),
    location: toNull(d.location),
    start_date: toNull(d.start_date),
    end_date: toNull(d.end_date),
    description: toNull(d.description),
    institution_url: toNull(d.institution_url),
    logo_url: toNull(d.logo_url),
    display_order: d.display_order,
  });
  if (error) return { error: error.message };
  revalidatePath('/');
  revalidatePath('/admin/education');
  redirect('/admin/education');
}

export async function updateEducationAction(
  id: string,
  prevState: { error: string | null },
  formData: FormData,
) {
  await requireAdmin();
  const raw = {
    institution: formData.get('institution'),
    degree: formData.get('degree'),
    field: formData.get('field'),
    location: formData.get('location'),
    start_date: formData.get('start_date'),
    end_date: formData.get('end_date'),
    description: formData.get('description'),
    institution_url: formData.get('institution_url'),
    logo_url: formData.get('logo_url'),
    display_order: formData.get('display_order'),
  };
  const parsed = educationSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase
    .from('education')
    .update({
      institution: d.institution,
      degree: d.degree,
      field: toNull(d.field),
      location: toNull(d.location),
      start_date: toNull(d.start_date),
      end_date: toNull(d.end_date),
      description: toNull(d.description),
      institution_url: toNull(d.institution_url),
      logo_url: toNull(d.logo_url),
      display_order: d.display_order,
    })
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/');
  revalidatePath('/admin/education');
  redirect('/admin/education');
}

export async function deleteEducationAction(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from('education').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/');
  revalidatePath('/admin/education');
}

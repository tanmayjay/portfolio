'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { educationSchema } from '@/lib/validation/education';
import { zodFormError, type FormErrorState } from '@/lib/validation/form-error';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

function parseSkillIds(formData: FormData): string[] {
  const raw = formData.get('skill_ids');
  if (!raw) return [];
  try {
    const arr = JSON.parse(String(raw));
    return Array.isArray(arr) ? arr.filter((v) => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

async function syncEducationSkills(
  educationId: string,
  skillIds: string[],
): Promise<string | null> {
  const supabase = await createClient();
  const { error: deleteError } = await supabase
    .from('education_skills')
    .delete()
    .eq('education_id', educationId);
  if (deleteError) return deleteError.message;
  if (skillIds.length > 0) {
    const { error: insertError } = await supabase
      .from('education_skills')
      .insert(skillIds.map((sid) => ({ education_id: educationId, skill_id: sid })));
    if (insertError) return insertError.message;
  }
  return null;
}

export async function createEducationAction(prevState: FormErrorState, formData: FormData) {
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
    gpa: formData.get('gpa'),
    gpa_scale: formData.get('gpa_scale'),
  };
  const parsed = educationSchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const d = parsed.data;
  const supabase = await createClient();
  const gpa = d.gpa ?? null;
  const gpaScale = d.gpa_scale ?? (gpa != null ? 4 : null);
  const { data, error } = await supabase
    .from('education')
    .insert({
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
      gpa,
      gpa_scale: gpaScale,
    })
    .select('id')
    .single();
  if (error) return { error: error.message };
  const createSkillError = await syncEducationSkills(data.id, parseSkillIds(formData));
  if (createSkillError) return { error: `Saved, but skills failed: ${createSkillError}` };
  revalidatePath('/');
  revalidatePath('/admin/education');
  redirect('/admin/education');
}

export async function updateEducationAction(
  id: string,
  prevState: FormErrorState,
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
    gpa: formData.get('gpa'),
    gpa_scale: formData.get('gpa_scale'),
  };
  const parsed = educationSchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const d = parsed.data;
  const supabase = await createClient();
  const gpa = d.gpa ?? null;
  const gpaScale = d.gpa_scale ?? (gpa != null ? 4 : null);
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
      gpa,
      gpa_scale: gpaScale,
    })
    .eq('id', id);
  if (error) return { error: error.message };
  const updateSkillError = await syncEducationSkills(id, parseSkillIds(formData));
  if (updateSkillError) return { error: `Saved, but skills failed: ${updateSkillError}` };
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

export async function bulkEducationAction(formData: FormData) {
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
  const { error } = await supabase.from('education').delete().in('id', ids);
  if (error) throw new Error(error.message);
  revalidatePath('/');
  revalidatePath('/admin/education');
}

/** Inline quick edit for institution/degree from the list table. */
export async function quickUpdateEducationAction(
  id: string,
  field: string,
  value: string,
): Promise<FormErrorState> {
  await requireAdmin();
  if (field !== 'institution' && field !== 'degree') return { error: 'Invalid field.' };
  const clean = value.trim();
  if (!clean) return { error: 'Value is required.' };
  if (clean.length > 200) return { error: 'Value is too long.' };
  const supabase = await createClient();
  const payload = field === 'institution' ? { institution: clean } : { degree: clean };
  const { error } = await supabase.from('education').update(payload).eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/');
  revalidatePath('/admin/education');
  return { error: null };
}

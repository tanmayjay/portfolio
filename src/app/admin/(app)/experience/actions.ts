'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { experienceSchema } from '@/lib/validation/experience';
import { zodFormError, type FormErrorState } from '@/lib/validation/form-error';

function toNull(s?: string): string | null {
  if (!s || s.trim() === '') return null;
  return s.trim();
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

async function syncExperienceSkills(
  experienceId: string,
  skillIds: string[],
): Promise<string | null> {
  const supabase = await createClient();
  const { error: deleteError } = await supabase
    .from('experience_skills')
    .delete()
    .eq('experience_id', experienceId);
  if (deleteError) return deleteError.message;
  if (skillIds.length > 0) {
    const { error: insertError } = await supabase
      .from('experience_skills')
      .insert(skillIds.map((sid) => ({ experience_id: experienceId, skill_id: sid })));
    if (insertError) return insertError.message;
  }
  return null;
}

export async function createExperienceAction(prevState: FormErrorState, formData: FormData) {
  await requireAdmin();
  const raw = {
    company: formData.get('company'),
    position: formData.get('position'),
    employment_type: formData.get('employment_type'),
    location: formData.get('location'),
    start_date: formData.get('start_date'),
    end_date: formData.get('end_date'),
    is_current: formData.get('is_current') === 'on',
    summary: formData.get('summary'),
    description: formData.get('description'),
    company_url: formData.get('company_url'),
    company_logo_url: formData.get('company_logo_url'),
    team_name: formData.get('team_name'),
    team_url: formData.get('team_url'),
    product_name: formData.get('product_name'),
    product_url: formData.get('product_url'),
    display_order: formData.get('display_order'),
  };
  const parsed = experienceSchema.safeParse(raw);
  if (!parsed.success) {
    return zodFormError(parsed.error, 'Invalid input.');
  }
  const d = parsed.data;
  if (d.is_current) d.end_date = '';

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('experiences')
    .insert({
      company: d.company,
      position: d.position,
      employment_type: toNull(d.employment_type),
      location: toNull(d.location),
      start_date: d.start_date,
      end_date: toNull(d.end_date),
      is_current: !!d.is_current,
      summary: toNull(d.summary),
      description: toNull(d.description),
      company_url: toNull(d.company_url),
      company_logo_url: toNull(d.company_logo_url),
      team_name: toNull(d.team_name),
      team_url: toNull(d.team_url),
      product_name: toNull(d.product_name),
      product_url: toNull(d.product_url),
      display_order: d.display_order,
    })
    .select('id')
    .single();
  if (error) return { error: error.message };
  const createSkillError = await syncExperienceSkills(data.id, parseSkillIds(formData));
  if (createSkillError) return { error: `Saved, but skills failed: ${createSkillError}` };
  revalidatePath('/');
  revalidatePath('/admin/experience');
  redirect('/admin/experience');
}

export async function updateExperienceAction(
  id: string,
  prevState: FormErrorState,
  formData: FormData,
) {
  await requireAdmin();
  const raw = {
    company: formData.get('company'),
    position: formData.get('position'),
    employment_type: formData.get('employment_type'),
    location: formData.get('location'),
    start_date: formData.get('start_date'),
    end_date: formData.get('end_date'),
    is_current: formData.get('is_current') === 'on',
    summary: formData.get('summary'),
    description: formData.get('description'),
    company_url: formData.get('company_url'),
    company_logo_url: formData.get('company_logo_url'),
    team_name: formData.get('team_name'),
    team_url: formData.get('team_url'),
    product_name: formData.get('product_name'),
    product_url: formData.get('product_url'),
    display_order: formData.get('display_order'),
  };
  const parsed = experienceSchema.safeParse(raw);
  if (!parsed.success) {
    return zodFormError(parsed.error, 'Invalid input.');
  }
  const d = parsed.data;
  if (d.is_current) d.end_date = '';

  const supabase = await createClient();
  const { error } = await supabase
    .from('experiences')
    .update({
      company: d.company,
      position: d.position,
      employment_type: toNull(d.employment_type),
      location: toNull(d.location),
      start_date: d.start_date,
      end_date: toNull(d.end_date),
      is_current: !!d.is_current,
      summary: toNull(d.summary),
      description: toNull(d.description),
      company_url: toNull(d.company_url),
      company_logo_url: toNull(d.company_logo_url),
      team_name: toNull(d.team_name),
      team_url: toNull(d.team_url),
      product_name: toNull(d.product_name),
      product_url: toNull(d.product_url),
      display_order: d.display_order,
    })
    .eq('id', id);
  if (error) return { error: error.message };
  const updateSkillError = await syncExperienceSkills(id, parseSkillIds(formData));
  if (updateSkillError) return { error: `Saved, but skills failed: ${updateSkillError}` };
  revalidatePath('/');
  revalidatePath('/admin/experience');
  redirect('/admin/experience');
}

export async function deleteExperienceAction(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from('experiences').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/');
  revalidatePath('/admin/experience');
}

export async function bulkExperiencesAction(formData: FormData) {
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
  const { error } = await supabase.from('experiences').delete().in('id', ids);
  if (error) throw new Error(error.message);
  revalidatePath('/');
  revalidatePath('/admin/experience');
}

/** Inline quick edit for position/company from the list table. */
export async function quickUpdateExperienceAction(
  id: string,
  field: string,
  value: string,
): Promise<FormErrorState> {
  await requireAdmin();
  if (field !== 'position' && field !== 'company') return { error: 'Invalid field.' };
  const clean = value.trim();
  if (!clean) return { error: 'Value is required.' };
  if (clean.length > 200) return { error: 'Value is too long.' };
  const supabase = await createClient();
  const payload = field === 'position' ? { position: clean } : { company: clean };
  const { error } = await supabase.from('experiences').update(payload).eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/');
  revalidatePath('/admin/experience');
  return { error: null };
}

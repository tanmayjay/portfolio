'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { zodFormError, type FormErrorState } from '@/lib/validation/form-error';
import { skillSchema } from '@/lib/validation/skill';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

async function assertValidCategory(category: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('skill_categories')
    .select('slug')
    .eq('slug', category)
    .maybeSingle();
  return data ? null : 'Unknown skill category. Manage categories first.';
}

export async function createSkillAction(prevState: FormErrorState, formData: FormData) {
  await requireAdmin();
  const raw = {
    name: formData.get('name'),
    category: formData.get('category'),
    icon: formData.get('icon'),
    description: formData.get('description'),
    years_experience: formData.get('years_experience'),
    is_featured: formData.get('is_featured') === 'on',
    display_order: formData.get('display_order'),
  };
  const parsed = skillSchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const d = parsed.data;
  const categoryError = await assertValidCategory(d.category);
  if (categoryError) return { error: categoryError };
  const supabase = await createClient();
  const { error } = await supabase.from('skills').insert({
    name: d.name,
    category: d.category,
    icon: toNull(d.icon),
    description: toNull(d.description),
    years_experience:
      d.years_experience === '' || d.years_experience === undefined
        ? null
        : Number(d.years_experience),
    is_featured: !!d.is_featured,
    display_order: d.display_order,
  });
  if (error) return { error: error.message };
  revalidatePath('/');
  revalidatePath('/admin/skills');
  redirect('/admin/skills');
}

export async function updateSkillAction(id: string, prevState: FormErrorState, formData: FormData) {
  await requireAdmin();
  const raw = {
    name: formData.get('name'),
    category: formData.get('category'),
    icon: formData.get('icon'),
    description: formData.get('description'),
    years_experience: formData.get('years_experience'),
    is_featured: formData.get('is_featured') === 'on',
    display_order: formData.get('display_order'),
  };
  const parsed = skillSchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const d = parsed.data;
  const categoryError = await assertValidCategory(d.category);
  if (categoryError) return { error: categoryError };
  const supabase = await createClient();
  const { error } = await supabase
    .from('skills')
    .update({
      name: d.name,
      category: d.category,
      icon: toNull(d.icon),
      description: toNull(d.description),
      years_experience:
        d.years_experience === '' || d.years_experience === undefined
          ? null
          : Number(d.years_experience),
      is_featured: !!d.is_featured,
      display_order: d.display_order,
    })
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/');
  revalidatePath('/admin/skills');
  redirect('/admin/skills');
}

export async function deleteSkillAction(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from('skills').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/');
  revalidatePath('/admin/skills');
}

function parseBulkIds(formData: FormData): string[] {
  try {
    const arr = JSON.parse(String(formData.get('ids') ?? '[]'));
    return Array.isArray(arr)
      ? arr.filter((v): v is string => typeof v === 'string' && v.length > 0).slice(0, 100)
      : [];
  } catch {
    return [];
  }
}

export async function bulkSkillsAction(formData: FormData) {
  await requireAdmin();
  const ids = parseBulkIds(formData);
  const op = String(formData.get('op') ?? '');
  if (ids.length === 0) return;
  const supabase = await createClient();
  if (op === 'delete') {
    const { error } = await supabase.from('skills').delete().in('id', ids);
    if (error) throw new Error(error.message);
  } else if (op === 'set-category') {
    const category = String(formData.get('category') ?? '').trim();
    if (!category) throw new Error('Choose a category first.');
    const { data } = await supabase
      .from('skill_categories')
      .select('slug')
      .eq('slug', category)
      .maybeSingle();
    if (!data) throw new Error('Unknown skill category.');
    const { error } = await supabase.from('skills').update({ category }).in('id', ids);
    if (error) throw new Error(error.message);
  } else if (op === 'featured' || op === 'unfeatured') {
    const { error } = await supabase
      .from('skills')
      .update({ is_featured: op === 'featured' })
      .in('id', ids);
    if (error) throw new Error(error.message);
  } else {
    throw new Error('Invalid bulk action.');
  }
  revalidatePath('/');
  revalidatePath('/admin/skills');
}

/** Inline quick edit for name/featured from the list table. */
export async function quickUpdateSkillAction(
  id: string,
  field: string,
  value: string,
): Promise<FormErrorState> {
  await requireAdmin();
  const supabase = await createClient();
  if (field === 'name') {
    const name = value.trim();
    if (!name) return { error: 'Name is required.' };
    if (name.length > 200) return { error: 'Name is too long.' };
    const { error } = await supabase.from('skills').update({ name }).eq('id', id);
    if (error) return { error: error.message };
  } else if (field === 'category') {
    const category = value.trim();
    if (!category) return { error: 'Category is required.' };
    const { data } = await supabase
      .from('skill_categories')
      .select('slug')
      .eq('slug', category)
      .maybeSingle();
    if (!data) return { error: 'Unknown skill category. Manage categories first.' };
    const { error } = await supabase.from('skills').update({ category }).eq('id', id);
    if (error) return { error: error.message };
  } else if (field === 'is_featured') {
    if (value !== 'true' && value !== 'false') return { error: 'Invalid value.' };
    const { error } = await supabase
      .from('skills')
      .update({ is_featured: value === 'true' })
      .eq('id', id);
    if (error) return { error: error.message };
  } else {
    return { error: 'Invalid field.' };
  }
  revalidatePath('/');
  revalidatePath('/admin/skills');
  return { error: null };
}

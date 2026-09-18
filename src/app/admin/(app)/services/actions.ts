'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/utils/slug';
import { serviceSchema } from '@/lib/validation/service';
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

async function syncServiceSkills(serviceId: string, skillIds: string[]): Promise<string | null> {
  const supabase = await createClient();
  const { error: deleteError } = await supabase
    .from('service_skills')
    .delete()
    .eq('service_id', serviceId);
  if (deleteError) return deleteError.message;
  if (skillIds.length > 0) {
    const { error: insertError } = await supabase
      .from('service_skills')
      .insert(skillIds.map((sid) => ({ service_id: serviceId, skill_id: sid })));
    if (insertError) return insertError.message;
  }
  return null;
}

export async function createServiceAction(prevState: FormErrorState, formData: FormData) {
  await requireAdmin();
  const title = String(formData.get('title') ?? '');
  const raw = {
    title,
    slug: String(formData.get('slug') ?? '').trim() || slugify(title),
    card_filename: formData.get('card_filename'),
    show_image: formData.get('show_image') === 'on',
    description: formData.get('description'),
    image_url: formData.get('image_url'),
    cta_label: formData.get('cta_label'),
    cta_url: formData.get('cta_url'),
    is_featured: formData.get('is_featured') === 'on',
    is_visible: formData.get('is_visible') === 'on',
    display_order: formData.get('display_order'),
  };
  const parsed = serviceSchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const d = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('services')
    .insert({
      title: d.title,
      slug: d.slug,
      card_filename: toNull(d.card_filename),
      show_image: d.show_image ?? true,
      description: toNull(d.description),
      image_url: toNull(d.image_url),
      cta_label: toNull(d.cta_label),
      cta_url: toNull(d.cta_url),
      is_featured: !!d.is_featured,
      is_visible: d.is_visible ?? true,
      display_order: d.display_order,
    })
    .select('id')
    .single();
  if (error) return { error: error.message };
  const createSkillError = await syncServiceSkills(data.id, parseSkillIds(formData));
  if (createSkillError) return { error: `Saved, but skills failed: ${createSkillError}` };
  revalidatePath('/');
  revalidatePath('/services');
  revalidatePath('/admin/services');
  redirect('/admin/services');
}

export async function updateServiceAction(
  id: string,
  prevState: FormErrorState,
  formData: FormData,
) {
  await requireAdmin();
  const title = String(formData.get('title') ?? '');
  const raw = {
    title,
    slug: String(formData.get('slug') ?? '').trim() || slugify(title),
    card_filename: formData.get('card_filename'),
    show_image: formData.get('show_image') === 'on',
    description: formData.get('description'),
    image_url: formData.get('image_url'),
    cta_label: formData.get('cta_label'),
    cta_url: formData.get('cta_url'),
    is_featured: formData.get('is_featured') === 'on',
    is_visible: formData.get('is_visible') === 'on',
    display_order: formData.get('display_order'),
  };
  const parsed = serviceSchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase
    .from('services')
    .update({
      title: d.title,
      slug: d.slug,
      card_filename: toNull(d.card_filename),
      show_image: d.show_image ?? true,
      description: toNull(d.description),
      image_url: toNull(d.image_url),
      cta_label: toNull(d.cta_label),
      cta_url: toNull(d.cta_url),
      is_featured: !!d.is_featured,
      is_visible: !!d.is_visible,
      display_order: d.display_order,
    })
    .eq('id', id);
  if (error) return { error: error.message };
  const updateSkillError = await syncServiceSkills(id, parseSkillIds(formData));
  if (updateSkillError) return { error: `Saved, but skills failed: ${updateSkillError}` };
  revalidatePath('/');
  revalidatePath('/services');
  revalidatePath('/admin/services');
  redirect('/admin/services');
}

export async function deleteServiceAction(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from('services').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/');
  revalidatePath('/services');
  revalidatePath('/admin/services');
}

/** Persist drag-and-drop ordering. Frontend cards follow display_order. */
export async function reorderServicesAction(ids: string[]) {
  await requireAdmin();
  const ordered = [...new Set(ids.filter((id) => typeof id === 'string' && id.length > 0))].slice(
    0,
    100,
  );
  const supabase = await createClient();
  const results = await Promise.all(
    ordered.map((id, index) =>
      supabase.from('services').update({ display_order: index }).eq('id', id),
    ),
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) throw new Error(failed.error.message);
  revalidatePath('/');
  revalidatePath('/services');
  revalidatePath('/admin/services');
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

export async function bulkServicesAction(formData: FormData) {
  await requireAdmin();
  const ids = parseBulkIds(formData);
  const op = String(formData.get('op') ?? '');
  if (ids.length === 0) return;
  const supabase = await createClient();
  if (op === 'delete') {
    const { error } = await supabase.from('services').delete().in('id', ids);
    if (error) throw new Error(error.message);
  } else if (op === 'show' || op === 'hide') {
    const { error } = await supabase
      .from('services')
      .update({ is_visible: op === 'show' })
      .in('id', ids);
    if (error) throw new Error(error.message);
  } else if (op === 'featured' || op === 'unfeatured') {
    const { error } = await supabase
      .from('services')
      .update({ is_featured: op === 'featured' })
      .in('id', ids);
    if (error) throw new Error(error.message);
  } else {
    throw new Error('Invalid bulk action.');
  }
  revalidatePath('/');
  revalidatePath('/services');
  revalidatePath('/admin/services');
}

/** Inline quick edit for title/slug/visible/featured from the list table. */
export async function quickUpdateServiceAction(
  id: string,
  field: string,
  value: string,
): Promise<FormErrorState> {
  await requireAdmin();
  const supabase = await createClient();
  if (field === 'title') {
    const title = value.trim();
    if (!title) return { error: 'Title is required.' };
    if (title.length > 200) return { error: 'Title is too long.' };
    const { error } = await supabase.from('services').update({ title }).eq('id', id);
    if (error) return { error: error.message };
  } else if (field === 'slug') {
    const slug = value.trim();
    if (slug.length > 80 || !/^[a-z0-9-]+$/.test(slug)) {
      return { error: 'Slug must be lowercase alphanumeric with hyphens.' };
    }
    const { error } = await supabase.from('services').update({ slug }).eq('id', id);
    if (error) return { error: error.message };
  } else if (field === 'is_visible' || field === 'is_featured') {
    if (value !== 'true' && value !== 'false') return { error: 'Invalid value.' };
    const flag = value === 'true';
    const { error } =
      field === 'is_visible'
        ? await supabase.from('services').update({ is_visible: flag }).eq('id', id)
        : await supabase.from('services').update({ is_featured: flag }).eq('id', id);
    if (error) return { error: error.message };
  } else {
    return { error: 'Invalid field.' };
  }
  revalidatePath('/');
  revalidatePath('/services');
  revalidatePath('/admin/services');
  return { error: null };
}

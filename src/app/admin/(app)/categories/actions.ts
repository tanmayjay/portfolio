'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/utils/slug';
import { categorySchema } from '@/lib/validation/category';
import { tagSchema } from '@/lib/validation/tag';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

// Categories
export async function createCategoryAction(
  prevState: { error: string | null },
  formData: FormData,
) {
  await requireAdmin();
  const name = String(formData.get('name') ?? '');
  const raw = {
    name,
    slug: String(formData.get('slug') ?? '').trim() || slugify(name),
    description: formData.get('description'),
  };
  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const supabase = await createClient();
  const { error } = await supabase.from('categories').insert({
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: toNull(parsed.data.description),
  });
  if (error) return { error: error.message };
  revalidatePath('/admin/categories');
  revalidatePath('/blog');
  redirect('/admin/categories');
}

export async function updateCategoryAction(
  id: string,
  prevState: { error: string | null },
  formData: FormData,
) {
  await requireAdmin();
  const name = String(formData.get('name') ?? '');
  const raw = {
    name,
    slug: String(formData.get('slug') ?? '').trim() || slugify(name),
    description: formData.get('description'),
  };
  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const supabase = await createClient();
  const { error } = await supabase
    .from('categories')
    .update({
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: toNull(parsed.data.description),
    })
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/categories');
  revalidatePath('/blog');
  redirect('/admin/categories');
}

export async function deleteCategoryAction(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/admin/categories');
  revalidatePath('/blog');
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

export async function bulkCategoriesAction(formData: FormData) {
  await requireAdmin();
  const ids = parseBulkIds(formData);
  if (ids.length === 0) return;
  if (String(formData.get('op') ?? '') !== 'delete') throw new Error('Invalid bulk action.');
  const supabase = await createClient();
  const { error } = await supabase.from('categories').delete().in('id', ids);
  if (error) throw new Error(error.message);
  revalidatePath('/admin/categories');
  revalidatePath('/blog');
}

function validateNameSlug(
  name: string,
  slug: string,
): { error: string | null; name?: string; slug?: string } {
  const cleanName = name.trim();
  const cleanSlug = slug.trim();
  if (!cleanName) return { error: 'Name is required.' };
  if (cleanName.length > 200) return { error: 'Name is too long.' };
  if (cleanSlug.length > 80 || !/^[a-z0-9-]+$/.test(cleanSlug)) {
    return { error: 'Slug must be lowercase alphanumeric with hyphens.' };
  }
  return { error: null, name: cleanName, slug: cleanSlug };
}

/** Inline quick edit for name/slug from the categories table. */
export async function quickUpdateCategoryAction(
  id: string,
  field: string,
  value: string,
): Promise<{ error: string | null }> {
  await requireAdmin();
  if (field !== 'name' && field !== 'slug') return { error: 'Invalid field.' };
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from('categories')
    .select('name, slug')
    .eq('id', id)
    .maybeSingle();
  if (!existing) return { error: 'Not found.' };
  const checked = validateNameSlug(
    field === 'name' ? value : existing.name,
    field === 'slug' ? value : existing.slug,
  );
  if (checked.error || !checked.name || !checked.slug)
    return { error: checked.error ?? 'Invalid input.' };
  const { error } = await supabase
    .from('categories')
    .update({ name: checked.name, slug: checked.slug })
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/categories');
  revalidatePath('/blog');
  return { error: null };
}

// Tags
export async function createTagAction(prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const name = String(formData.get('name') ?? '');
  const raw = { name, slug: String(formData.get('slug') ?? '').trim() || slugify(name) };
  const parsed = tagSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const supabase = await createClient();
  const { error } = await supabase
    .from('tags')
    .insert({ name: parsed.data.name, slug: parsed.data.slug });
  if (error) return { error: error.message };
  revalidatePath('/admin/categories');
  redirect('/admin/categories');
}

export async function updateTagAction(
  id: string,
  prevState: { error: string | null },
  formData: FormData,
) {
  await requireAdmin();
  const name = String(formData.get('name') ?? '');
  const raw = { name, slug: String(formData.get('slug') ?? '').trim() || slugify(name) };
  const parsed = tagSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const supabase = await createClient();
  const { error } = await supabase
    .from('tags')
    .update({ name: parsed.data.name, slug: parsed.data.slug })
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/categories');
  redirect('/admin/categories');
}

export async function deleteTagAction(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from('tags').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/admin/categories');
}

export async function bulkTagsAction(formData: FormData) {
  await requireAdmin();
  const ids = parseBulkIds(formData);
  if (ids.length === 0) return;
  if (String(formData.get('op') ?? '') !== 'delete') throw new Error('Invalid bulk action.');
  const supabase = await createClient();
  const { error } = await supabase.from('tags').delete().in('id', ids);
  if (error) throw new Error(error.message);
  revalidatePath('/admin/categories');
}

/** Inline quick edit for name/slug from the tags table. */
export async function quickUpdateTagAction(
  id: string,
  field: string,
  value: string,
): Promise<{ error: string | null }> {
  await requireAdmin();
  if (field !== 'name' && field !== 'slug') return { error: 'Invalid field.' };
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from('tags')
    .select('name, slug')
    .eq('id', id)
    .maybeSingle();
  if (!existing) return { error: 'Not found.' };
  const name = (field === 'name' ? value : existing.name).trim();
  const slug = (field === 'slug' ? value : existing.slug).trim();
  if (!name) return { error: 'Name is required.' };
  if (slug.length > 80 || !/^[a-z0-9-]+$/.test(slug)) {
    return { error: 'Slug must be lowercase alphanumeric with hyphens.' };
  }
  const { error } = await supabase.from('tags').update({ name, slug }).eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/categories');
  return { error: null };
}

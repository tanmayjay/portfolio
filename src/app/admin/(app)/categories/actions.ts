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
export async function createCategoryAction(prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const name = String(formData.get('name') ?? '');
  const raw = { name, slug: String(formData.get('slug') ?? '').trim() || slugify(name), description: formData.get('description') };
  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const supabase = await createClient();
  const { error } = await supabase.from('categories').insert({ name: parsed.data.name, slug: parsed.data.slug, description: toNull(parsed.data.description) });
  if (error) return { error: error.message };
  revalidatePath('/admin/categories');
  revalidatePath('/blog');
  redirect('/admin/categories');
}

export async function updateCategoryAction(id: string, prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const name = String(formData.get('name') ?? '');
  const raw = { name, slug: String(formData.get('slug') ?? '').trim() || slugify(name), description: formData.get('description') };
  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const supabase = await createClient();
  const { error } = await supabase.from('categories').update({ name: parsed.data.name, slug: parsed.data.slug, description: toNull(parsed.data.description) }).eq('id', id);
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

// Tags
export async function createTagAction(prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const name = String(formData.get('name') ?? '');
  const raw = { name, slug: String(formData.get('slug') ?? '').trim() || slugify(name) };
  const parsed = tagSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const supabase = await createClient();
  const { error } = await supabase.from('tags').insert({ name: parsed.data.name, slug: parsed.data.slug });
  if (error) return { error: error.message };
  revalidatePath('/admin/categories');
  redirect('/admin/categories');
}

export async function updateTagAction(id: string, prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const name = String(formData.get('name') ?? '');
  const raw = { name, slug: String(formData.get('slug') ?? '').trim() || slugify(name) };
  const parsed = tagSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const supabase = await createClient();
  const { error } = await supabase.from('tags').update({ name: parsed.data.name, slug: parsed.data.slug }).eq('id', id);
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

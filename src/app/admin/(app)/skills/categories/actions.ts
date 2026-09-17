'use server';

import { revalidatePath } from 'next/cache';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/utils/slug';
import type { FormErrorState } from '@/lib/validation/form-error';

const REVALIDATE = ['/', '/admin/skills', '/admin/skills/categories'] as const;

function revalidateAll() {
  for (const p of REVALIDATE) revalidatePath(p);
}

function parseIds(formData: FormData, key: string): string[] {
  const raw = formData.get(key);
  if (!raw) return [];
  try {
    const arr = JSON.parse(String(raw));
    return Array.isArray(arr)
      ? arr.filter((v) => typeof v === 'string' && v.length > 0).slice(0, 100)
      : [];
  } catch {
    return [];
  }
}

function validateSlug(slug: string): string | null {
  if (!slug) return 'Slug is required.';
  if (slug.length > 50 || !/^[a-z0-9-]+$/.test(slug)) {
    return 'Slug must be lowercase alphanumeric with hyphens.';
  }
  return null;
}

async function skillsInUse(slugs: string[]): Promise<string[]> {
  if (slugs.length === 0) return [];
  const supabase = await createClient();
  const { data } = await supabase.from('skills').select('category').in('category', slugs);
  return [...new Set((data ?? []).map((r) => r.category))];
}

export async function createSkillCategoryAction(prevState: FormErrorState, formData: FormData) {
  await requireAdmin();
  const label = String(formData.get('label') ?? '').trim();
  const slug = String(formData.get('slug') ?? '').trim() || slugify(label);
  const displayOrder = Number(formData.get('display_order') ?? 0);
  if (!label) return { error: 'Label is required.' };
  if (label.length > 50) return { error: 'Label is too long.' };
  const slugError = validateSlug(slug);
  if (slugError) return { error: slugError };
  const supabase = await createClient();
  const { error } = await supabase.from('skill_categories').insert({
    slug,
    label,
    display_order: Number.isFinite(displayOrder) ? Math.floor(displayOrder) : 0,
  });
  if (error) return { error: error.message };
  revalidateAll();
  return { error: null };
}

export async function deleteSkillCategoryAction(slug: string) {
  await requireAdmin();
  const inUse = await skillsInUse([slug]);
  if (inUse.length > 0) throw new Error('Category still has skills — move or delete them first.');
  const supabase = await createClient();
  const { error } = await supabase.from('skill_categories').delete().eq('slug', slug);
  if (error) throw new Error(error.message);
  revalidateAll();
}

export async function bulkSkillCategoriesAction(formData: FormData) {
  await requireAdmin();
  const ids = parseIds(formData, 'ids');
  if (ids.length === 0) return;
  if (String(formData.get('op') ?? '') !== 'delete') throw new Error('Invalid bulk action.');
  const inUse = await skillsInUse(ids);
  if (inUse.length > 0) {
    throw new Error(`In use, not deleted: ${inUse.join(', ')}. Move those skills first.`);
  }
  const supabase = await createClient();
  const { error } = await supabase.from('skill_categories').delete().in('slug', ids);
  if (error) throw new Error(error.message);
  revalidateAll();
}

/** Inline quick edit for label/slug from the list table. */
export async function quickUpdateSkillCategoryAction(
  slug: string,
  field: string,
  value: string,
): Promise<FormErrorState> {
  await requireAdmin();
  const supabase = await createClient();
  if (field === 'label') {
    const label = value.trim();
    if (!label) return { error: 'Label is required.' };
    if (label.length > 50) return { error: 'Label is too long.' };
    const { error } = await supabase.from('skill_categories').update({ label }).eq('slug', slug);
    if (error) return { error: error.message };
  } else if (field === 'slug') {
    const next = value.trim();
    const slugError = validateSlug(next);
    if (slugError) return { error: slugError };
    // Attached skills follow automatically (FK on update cascade).
    const { error } = await supabase
      .from('skill_categories')
      .update({ slug: next })
      .eq('slug', slug);
    if (error) return { error: error.message };
  } else {
    return { error: 'Invalid field.' };
  }
  revalidateAll();
  return { error: null };
}

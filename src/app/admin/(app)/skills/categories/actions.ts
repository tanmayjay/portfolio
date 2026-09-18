'use server';

import { revalidatePath } from 'next/cache';

import { requireAdmin } from '@/lib/auth/require-admin';
import { UNCATEGORIZED_SLUG } from '@/lib/data/skill-categories';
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

/** Ensure the default fallback category exists (insert-only, never overwrites a renamed label). */
async function ensureUncategorizedCategory() {
  const supabase = await createClient();
  const { error } = await supabase.from('skill_categories').upsert(
    { slug: UNCATEGORIZED_SLUG, label: 'Other', display_order: 999 },
    {
      onConflict: 'slug',
      ignoreDuplicates: true,
    },
  );
  if (error) throw new Error(error.message);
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
  if (slug === UNCATEGORIZED_SLUG) {
    throw new Error('The default Uncategorized category cannot be deleted.');
  }
  await ensureUncategorizedCategory();
  const supabase = await createClient();
  // Skills in a deleted category move to Uncategorized (FK blocks orphans).
  const { error: moveError } = await supabase
    .from('skills')
    .update({ category: UNCATEGORIZED_SLUG })
    .eq('category', slug);
  if (moveError) throw new Error(moveError.message);
  const { error } = await supabase.from('skill_categories').delete().eq('slug', slug);
  if (error) throw new Error(error.message);
  revalidateAll();
}

export async function bulkSkillCategoriesAction(formData: FormData) {
  await requireAdmin();
  const ids = parseIds(formData, 'ids');
  if (ids.length === 0) return;
  if (String(formData.get('op') ?? '') !== 'delete') throw new Error('Invalid bulk action.');
  const deletable = ids.filter((id) => id !== UNCATEGORIZED_SLUG);
  if (deletable.length === 0) {
    throw new Error('The default Uncategorized category cannot be deleted.');
  }
  await ensureUncategorizedCategory();
  const supabase = await createClient();
  const { error: moveError } = await supabase
    .from('skills')
    .update({ category: UNCATEGORIZED_SLUG })
    .in('category', deletable);
  if (moveError) throw new Error(moveError.message);
  const { error } = await supabase.from('skill_categories').delete().in('slug', deletable);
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
  } else if (field === 'display_order') {
    const order = Number(value);
    if (!Number.isInteger(order) || order < 0 || order > 9999) {
      return { error: 'Order must be a whole number between 0 and 9999.' };
    }
    const { error } = await supabase
      .from('skill_categories')
      .update({ display_order: order })
      .eq('slug', slug);
    if (error) return { error: error.message };
  } else if (field === 'slug') {
    if (slug === UNCATEGORIZED_SLUG) {
      return { error: 'The default category slug cannot be changed.' };
    }
    const next = value.trim();
    if (next === UNCATEGORIZED_SLUG)
      return { error: 'That slug is reserved for the default category.' };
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

/** Persist drag-and-drop / up-down ordering. Frontend cards follow display_order. */
export async function reorderSkillCategoriesAction(slugs: string[]) {
  await requireAdmin();
  const ordered = [...new Set(slugs.filter((s) => typeof s === 'string' && s.length > 0))].slice(
    0,
    100,
  );
  const supabase = await createClient();
  const results = await Promise.all(
    ordered.map((slug, index) =>
      supabase.from('skill_categories').update({ display_order: index }).eq('slug', slug),
    ),
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) throw new Error(failed.error.message);
  revalidateAll();
}

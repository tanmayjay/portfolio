'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/utils/slug';
import { productSchema } from '@/lib/validation/product';
import { zodFormError, type FormErrorState } from '@/lib/validation/form-error';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

export async function createProductAction(prevState: FormErrorState, formData: FormData) {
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
    status: formData.get('status'),
    display_order: formData.get('display_order'),
  };
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from('products').insert({
    title: d.title,
    slug: d.slug,
    card_filename: toNull(d.card_filename),
    show_image: d.show_image ?? true,
    description: toNull(d.description),
    image_url: toNull(d.image_url),
    cta_label: toNull(d.cta_label),
    cta_url: toNull(d.cta_url),
    is_featured: !!d.is_featured,
    status: d.status,
    display_order: d.display_order,
  });
  if (error) return { error: error.message };
  revalidatePath('/');
  revalidatePath('/products');
  revalidatePath('/admin/products');
  redirect('/admin/products');
}

export async function updateProductAction(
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
    status: formData.get('status'),
    display_order: formData.get('display_order'),
  };
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const d = parsed.data;
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from('products')
    .select('slug')
    .eq('id', id)
    .maybeSingle();
  const { error } = await supabase
    .from('products')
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
      status: d.status,
      display_order: d.display_order,
    })
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/');
  revalidatePath('/products');
  if (existing?.slug) revalidatePath(`/products/${existing.slug}`);
  revalidatePath(`/products/${d.slug}`);
  revalidatePath('/admin/products');
  redirect('/admin/products');
}

export async function deleteProductAction(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from('products').select('slug').eq('id', id).maybeSingle();
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/');
  revalidatePath('/products');
  if (data?.slug) revalidatePath(`/products/${data.slug}`);
  revalidatePath('/admin/products');
}

/** Persist drag-and-drop ordering. Frontend cards follow display_order. */
export async function reorderProductsAction(ids: string[]) {
  await requireAdmin();
  const ordered = [...new Set(ids.filter((id) => typeof id === 'string' && id.length > 0))].slice(
    0,
    100,
  );
  const supabase = await createClient();
  const results = await Promise.all(
    ordered.map((id, index) =>
      supabase.from('products').update({ display_order: index }).eq('id', id),
    ),
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) throw new Error(failed.error.message);
  revalidatePath('/');
  revalidatePath('/products');
  revalidatePath('/admin/products');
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

const BULK_STATUSES = ['beta', 'live', 'sunset'] as const;

export async function bulkProductsAction(formData: FormData) {
  await requireAdmin();
  const ids = parseBulkIds(formData);
  const op = String(formData.get('op') ?? '');
  if (ids.length === 0) return;
  const supabase = await createClient();
  if (op === 'delete') {
    const { data } = await supabase.from('products').select('slug').in('id', ids);
    const { error } = await supabase.from('products').delete().in('id', ids);
    if (error) throw new Error(error.message);
    for (const row of data ?? []) {
      if (row.slug) revalidatePath(`/products/${row.slug}`);
    }
  } else if ((BULK_STATUSES as readonly string[]).includes(op)) {
    const { error } = await supabase.from('products').update({ status: op }).in('id', ids);
    if (error) throw new Error(error.message);
  } else if (op === 'featured' || op === 'unfeatured') {
    const { error } = await supabase
      .from('products')
      .update({ is_featured: op === 'featured' })
      .in('id', ids);
    if (error) throw new Error(error.message);
  } else {
    throw new Error('Invalid bulk action.');
  }
  revalidatePath('/');
  revalidatePath('/products');
  revalidatePath('/admin/products');
}

const QUICK_PRODUCT_STATUSES = ['beta', 'live', 'sunset'] as const;

/** Inline quick edit for title/slug/status/featured from the list table. */
export async function quickUpdateProductAction(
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
    const { error } = await supabase.from('products').update({ title }).eq('id', id);
    if (error) return { error: error.message };
  } else if (field === 'slug') {
    const slug = value.trim();
    if (slug.length > 80 || !/^[a-z0-9-]+$/.test(slug)) {
      return { error: 'Slug must be lowercase alphanumeric with hyphens.' };
    }
    const { data: existing } = await supabase
      .from('products')
      .select('slug')
      .eq('id', id)
      .maybeSingle();
    const { error } = await supabase.from('products').update({ slug }).eq('id', id);
    if (error) return { error: error.message };
    if (existing?.slug && existing.slug !== slug) revalidatePath(`/products/${existing.slug}`);
    revalidatePath(`/products/${slug}`);
  } else if (field === 'status') {
    if (!(QUICK_PRODUCT_STATUSES as readonly string[]).includes(value)) {
      return { error: 'Invalid status.' };
    }
    const { error } = await supabase.from('products').update({ status: value }).eq('id', id);
    if (error) return { error: error.message };
  } else if (field === 'is_featured') {
    if (value !== 'true' && value !== 'false') return { error: 'Invalid value.' };
    const { error } = await supabase
      .from('products')
      .update({ is_featured: value === 'true' })
      .eq('id', id);
    if (error) return { error: error.message };
  } else {
    return { error: 'Invalid field.' };
  }
  revalidatePath('/');
  revalidatePath('/products');
  revalidatePath('/admin/products');
  return { error: null };
}

'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/utils/slug';
import { productSchema } from '@/lib/validation/product';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

export async function createProductAction(prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const title = String(formData.get('title') ?? '');
  const raw = {
    title,
    slug: String(formData.get('slug') ?? '').trim() || slugify(title),
    description: formData.get('description'),
    image_url: formData.get('image_url'),
    cta_label: formData.get('cta_label'),
    cta_url: formData.get('cta_url'),
    is_featured: formData.get('is_featured') === 'on',
    status: formData.get('status'),
    display_order: formData.get('display_order'),
  };
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from('products').insert({
    title: d.title,
    slug: d.slug,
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

export async function updateProductAction(id: string, prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const title = String(formData.get('title') ?? '');
  const raw = {
    title,
    slug: String(formData.get('slug') ?? '').trim() || slugify(title),
    description: formData.get('description'),
    image_url: formData.get('image_url'),
    cta_label: formData.get('cta_label'),
    cta_url: formData.get('cta_url'),
    is_featured: formData.get('is_featured') === 'on',
    status: formData.get('status'),
    display_order: formData.get('display_order'),
  };
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const d = parsed.data;
  const supabase = await createClient();
  const { data: existing } = await supabase.from('products').select('slug').eq('id', id).maybeSingle();
  const { error } = await supabase
    .from('products')
    .update({
      title: d.title,
      slug: d.slug,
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

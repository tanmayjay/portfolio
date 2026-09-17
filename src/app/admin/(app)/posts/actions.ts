'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/utils/slug';
import { postSchema } from '@/lib/validation/post';
import { zodFormError, type FormErrorState } from '@/lib/validation/form-error';

function toNull(s?: string): string | null {
  if (!s || s.trim() === '') return null;
  return s.trim();
}

function parseIds(formData: FormData, key: string): string[] {
  const raw = formData.get(key);
  if (!raw) return [];
  try {
    const arr = JSON.parse(String(raw));
    return Array.isArray(arr) ? arr.filter((v) => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

async function syncTaxonomies(postId: string, categoryIds: string[], tagIds: string[]) {
  const supabase = await createClient();
  await supabase.from('post_categories').delete().eq('post_id', postId);
  await supabase.from('post_tags').delete().eq('post_id', postId);
  if (categoryIds.length > 0) {
    await supabase
      .from('post_categories')
      .insert(categoryIds.map((cid) => ({ post_id: postId, category_id: cid })));
  }
  if (tagIds.length > 0) {
    await supabase
      .from('post_tags')
      .insert(tagIds.map((tid) => ({ post_id: postId, tag_id: tid })));
  }
}

export async function createPostAction(prevState: FormErrorState, formData: FormData) {
  await requireAdmin();
  const slugInput = String(formData.get('slug') ?? '').trim();
  const title = String(formData.get('title') ?? '');
  const raw = {
    title,
    slug: slugInput || slugify(title),
    card_filename: formData.get('card_filename'),
    show_image: formData.get('show_image') === 'on',
    excerpt: formData.get('excerpt'),
    content: formData.get('content'),
    featured_image_url: formData.get('featured_image_url'),
    status: formData.get('status'),
    seo_title: formData.get('seo_title'),
    seo_description: formData.get('seo_description'),
    og_image_url: formData.get('og_image_url'),
    canonical_url: formData.get('canonical_url'),
    category_ids: parseIds(formData, 'category_ids'),
    tag_ids: parseIds(formData, 'tag_ids'),
  };
  const parsed = postSchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const d = parsed.data;
  const publishedAt = d.status === 'published' ? new Date().toISOString() : null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('posts')
    .insert({
      title: d.title,
      slug: d.slug,
      card_filename: toNull(d.card_filename),
      show_image: d.show_image ?? true,
      excerpt: toNull(d.excerpt),
      content: toNull(d.content),
      featured_image_url: toNull(d.featured_image_url),
      status: d.status,
      published_at: publishedAt,
      seo_title: toNull(d.seo_title),
      seo_description: toNull(d.seo_description),
      og_image_url: toNull(d.og_image_url),
      canonical_url: toNull(d.canonical_url),
    })
    .select('id')
    .single();

  if (error) return { error: error.message };
  await syncTaxonomies(data.id, d.category_ids, d.tag_ids);
  revalidatePath('/blog');
  revalidatePath('/');
  revalidatePath('/admin/posts');
  redirect('/admin/posts');
}

const QUICK_STATUSES = ['draft', 'published', 'archived'] as const;

/** Inline quick edit for title/slug/status from the list table. */
export async function quickUpdatePostAction(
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
    const { error } = await supabase.from('posts').update({ title }).eq('id', id);
    if (error) return { error: error.message };
  } else if (field === 'slug') {
    const slug = value.trim();
    if (slug.length > 80 || !/^[a-z0-9-]+$/.test(slug)) {
      return { error: 'Slug must be lowercase alphanumeric with hyphens.' };
    }
    const { data: existing } = await supabase
      .from('posts')
      .select('slug')
      .eq('id', id)
      .maybeSingle();
    const { error } = await supabase.from('posts').update({ slug }).eq('id', id);
    if (error) return { error: error.message };
    if (existing?.slug && existing.slug !== slug) revalidatePath(`/blog/${existing.slug}`);
    revalidatePath(`/blog/${slug}`);
  } else if (field === 'status') {
    if (!(QUICK_STATUSES as readonly string[]).includes(value)) return { error: 'Invalid status.' };
    const { data: existing } = await supabase
      .from('posts')
      .select('slug')
      .eq('id', id)
      .maybeSingle();
    const { error } = await supabase.from('posts').update({ status: value }).eq('id', id);
    if (error) return { error: error.message };
    if (value === 'published') {
      await supabase
        .from('posts')
        .update({ published_at: new Date().toISOString() })
        .eq('id', id)
        .is('published_at', null);
    } else {
      await supabase.from('posts').update({ published_at: null }).eq('id', id);
    }
    if (existing?.slug) revalidatePath(`/blog/${existing.slug}`);
  } else {
    return { error: 'Invalid field.' };
  }
  revalidatePath('/blog');
  revalidatePath('/');
  revalidatePath('/admin/posts');
  return { error: null };
}

export async function updatePostAction(id: string, prevState: FormErrorState, formData: FormData) {
  await requireAdmin();
  const raw = {
    title: String(formData.get('title') ?? ''),
    slug: String(formData.get('slug') ?? '').trim() || slugify(String(formData.get('title') ?? '')),
    card_filename: formData.get('card_filename'),
    show_image: formData.get('show_image') === 'on',
    excerpt: formData.get('excerpt'),
    content: formData.get('content'),
    featured_image_url: formData.get('featured_image_url'),
    status: formData.get('status'),
    seo_title: formData.get('seo_title'),
    seo_description: formData.get('seo_description'),
    og_image_url: formData.get('og_image_url'),
    canonical_url: formData.get('canonical_url'),
    category_ids: parseIds(formData, 'category_ids'),
    tag_ids: parseIds(formData, 'tag_ids'),
  };
  const parsed = postSchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const d = parsed.data;

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from('posts')
    .select('status, published_at')
    .eq('id', id)
    .maybeSingle();
  let publishedAt: string | null | undefined;
  if (existing) {
    if (d.status === 'published' && !existing.published_at) publishedAt = new Date().toISOString();
    else if (d.status !== 'published') publishedAt = null;
    else publishedAt = undefined;
  }

  const payload = {
    title: d.title,
    slug: d.slug,
    card_filename: toNull(d.card_filename),
    show_image: d.show_image ?? true,
    excerpt: toNull(d.excerpt),
    content: toNull(d.content),
    featured_image_url: toNull(d.featured_image_url),
    status: d.status,
    seo_title: toNull(d.seo_title),
    seo_description: toNull(d.seo_description),
    og_image_url: toNull(d.og_image_url),
    canonical_url: toNull(d.canonical_url),
    ...(publishedAt !== undefined ? { published_at: publishedAt } : {}),
  };

  const { error } = await supabase.from('posts').update(payload).eq('id', id);
  if (error) return { error: error.message };
  await syncTaxonomies(id, d.category_ids, d.tag_ids);
  revalidatePath('/blog');
  revalidatePath(`/blog/${d.slug}`);
  revalidatePath('/');
  revalidatePath('/admin/posts');
  revalidatePath(`/admin/posts/${id}/preview`);
  // Stay on the edit page so the "Preview post" link keeps reflecting
  // the freshly saved state; it may target a new slug, so include that.
  redirect(`/admin/posts/${id}/edit?updated=1`);
}

export async function deletePostAction(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from('posts').select('slug').eq('id', id).maybeSingle();
  await supabase.from('posts').delete().eq('id', id);
  if (data?.slug) revalidatePath(`/blog/${data.slug}`);
  revalidatePath('/blog');
  revalidatePath('/');
  revalidatePath('/admin/posts');
}

const BULK_STATUSES = ['draft', 'published', 'archived'] as const;

export async function bulkPostsAction(formData: FormData) {
  await requireAdmin();
  const ids = parseIds(formData, 'ids');
  const op = String(formData.get('op') ?? '');
  if (ids.length === 0) return;
  const supabase = await createClient();
  if (op === 'delete') {
    const { data } = await supabase.from('posts').select('slug').in('id', ids);
    const { error } = await supabase.from('posts').delete().in('id', ids);
    if (error) throw new Error(error.message);
    for (const row of data ?? []) {
      if (row.slug) revalidatePath(`/blog/${row.slug}`);
    }
  } else if ((BULK_STATUSES as readonly string[]).includes(op)) {
    const { error } = await supabase.from('posts').update({ status: op }).in('id', ids);
    if (error) throw new Error(error.message);
    if (op === 'published') {
      await supabase
        .from('posts')
        .update({ published_at: new Date().toISOString() })
        .in('id', ids)
        .is('published_at', null);
    } else {
      await supabase.from('posts').update({ published_at: null }).in('id', ids);
    }
  } else {
    throw new Error('Invalid bulk action.');
  }
  revalidatePath('/blog');
  revalidatePath('/');
  revalidatePath('/admin/posts');
}

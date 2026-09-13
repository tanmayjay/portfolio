'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/utils/slug';
import { projectSchema } from '@/lib/validation/project';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

export async function createProjectAction(prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const title = String(formData.get('title') ?? '');
  const raw = {
    title,
    slug: String(formData.get('slug') ?? '').trim() || slugify(title),
    short_description: formData.get('short_description'),
    description: formData.get('description'),
    image_url: formData.get('image_url'),
    github_url: formData.get('github_url'),
    live_url: formData.get('live_url'),
    project_url: formData.get('project_url'),
    associated_with: formData.get('associated_with'),
    status: formData.get('status'),
    is_featured: formData.get('is_featured') === 'on',
    display_order: formData.get('display_order'),
  };
  const parsed = projectSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const d = parsed.data;

  const supabase = await createClient();
  const { error } = await supabase.from('projects').insert({
    title: d.title,
    slug: d.slug,
    short_description: toNull(d.short_description),
    description: toNull(d.description),
    image_url: toNull(d.image_url),
    github_url: toNull(d.github_url),
    live_url: toNull(d.live_url),
    project_url: toNull(d.project_url),
    associated_with: toNull(d.associated_with),
    status: toNull(d.status) ?? 'completed',
    is_featured: !!d.is_featured,
    display_order: d.display_order,
  });
  if (error) return { error: error.message };
  revalidatePath('/');
  revalidatePath('/projects');
  revalidatePath('/admin/projects');
  redirect('/admin/projects');
}

export async function updateProjectAction(id: string, prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const title = String(formData.get('title') ?? '');
  const raw = {
    title,
    slug: String(formData.get('slug') ?? '').trim() || slugify(title),
    short_description: formData.get('short_description'),
    description: formData.get('description'),
    image_url: formData.get('image_url'),
    github_url: formData.get('github_url'),
    live_url: formData.get('live_url'),
    project_url: formData.get('project_url'),
    associated_with: formData.get('associated_with'),
    status: formData.get('status'),
    is_featured: formData.get('is_featured') === 'on',
    display_order: formData.get('display_order'),
  };
  const parsed = projectSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const d = parsed.data;

  const supabase = await createClient();
  const { data: existing } = await supabase.from('projects').select('slug').eq('id', id).maybeSingle();
  const { error } = await supabase
    .from('projects')
    .update({
      title: d.title,
      slug: d.slug,
      short_description: toNull(d.short_description),
      description: toNull(d.description),
      image_url: toNull(d.image_url),
      github_url: toNull(d.github_url),
      live_url: toNull(d.live_url),
      project_url: toNull(d.project_url),
      associated_with: toNull(d.associated_with),
      status: toNull(d.status) ?? 'completed',
      is_featured: !!d.is_featured,
      display_order: d.display_order,
    })
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/');
  revalidatePath('/projects');
  if (existing?.slug) revalidatePath(`/projects/${existing.slug}`);
  revalidatePath(`/projects/${d.slug}`);
  revalidatePath('/admin/projects');
  redirect('/admin/projects');
}

export async function deleteProjectAction(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from('projects').select('slug').eq('id', id).maybeSingle();
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/');
  revalidatePath('/projects');
  if (data?.slug) revalidatePath(`/projects/${data.slug}`);
  revalidatePath('/admin/projects');
}

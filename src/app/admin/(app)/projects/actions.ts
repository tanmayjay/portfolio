'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/utils/slug';
import { projectSchema } from '@/lib/validation/project';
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

async function syncProjectSkills(projectId: string, skillIds: string[]): Promise<string | null> {
  const supabase = await createClient();
  const { error: deleteError } = await supabase
    .from('project_skills')
    .delete()
    .eq('project_id', projectId);
  if (deleteError) return deleteError.message;
  if (skillIds.length > 0) {
    const { error: insertError } = await supabase
      .from('project_skills')
      .insert(skillIds.map((sid) => ({ project_id: projectId, skill_id: sid })));
    if (insertError) return insertError.message;
  }
  return null;
}

export async function createProjectAction(prevState: FormErrorState, formData: FormData) {
  await requireAdmin();
  const title = String(formData.get('title') ?? '');
  const raw = {
    title,
    slug: String(formData.get('slug') ?? '').trim() || slugify(title),
    card_filename: formData.get('card_filename'),
    show_image: formData.get('show_image') === 'on',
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
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const d = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('projects')
    .insert({
      title: d.title,
      slug: d.slug,
      card_filename: toNull(d.card_filename),
      show_image: d.show_image ?? true,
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
    .select('id')
    .single();
  if (error) return { error: error.message };
  const createSkillError = await syncProjectSkills(data.id, parseSkillIds(formData));
  if (createSkillError) return { error: `Saved, but skills failed: ${createSkillError}` };
  revalidatePath('/');
  revalidatePath('/projects');
  revalidatePath('/admin/projects');
  redirect('/admin/projects');
}

export async function updateProjectAction(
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
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const d = parsed.data;

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from('projects')
    .select('slug')
    .eq('id', id)
    .maybeSingle();
  const { error } = await supabase
    .from('projects')
    .update({
      title: d.title,
      slug: d.slug,
      card_filename: toNull(d.card_filename),
      show_image: d.show_image ?? true,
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
  const updateSkillError = await syncProjectSkills(id, parseSkillIds(formData));
  if (updateSkillError) return { error: `Saved, but skills failed: ${updateSkillError}` };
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

/** Persist drag-and-drop ordering. Frontend cards follow display_order. */
export async function reorderProjectsAction(ids: string[]) {
  await requireAdmin();
  const ordered = [...new Set(ids.filter((id) => typeof id === 'string' && id.length > 0))].slice(
    0,
    100,
  );
  const supabase = await createClient();
  const results = await Promise.all(
    ordered.map((id, index) =>
      supabase.from('projects').update({ display_order: index }).eq('id', id),
    ),
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) throw new Error(failed.error.message);
  revalidatePath('/');
  revalidatePath('/projects');
  revalidatePath('/admin/projects');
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

export async function bulkProjectsAction(formData: FormData) {
  await requireAdmin();
  const ids = parseBulkIds(formData);
  const op = String(formData.get('op') ?? '');
  if (ids.length === 0) return;
  const supabase = await createClient();
  if (op === 'delete') {
    const { data } = await supabase.from('projects').select('slug').in('id', ids);
    const { error } = await supabase.from('projects').delete().in('id', ids);
    if (error) throw new Error(error.message);
    for (const row of data ?? []) {
      if (row.slug) revalidatePath(`/projects/${row.slug}`);
    }
  } else if (op === 'featured' || op === 'unfeatured') {
    const { error } = await supabase
      .from('projects')
      .update({ is_featured: op === 'featured' })
      .in('id', ids);
    if (error) throw new Error(error.message);
  } else {
    throw new Error('Invalid bulk action.');
  }
  revalidatePath('/');
  revalidatePath('/projects');
  revalidatePath('/admin/projects');
}

/** Inline quick edit for title/slug/featured from the list table. */
export async function quickUpdateProjectAction(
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
    const { error } = await supabase.from('projects').update({ title }).eq('id', id);
    if (error) return { error: error.message };
  } else if (field === 'slug') {
    const slug = value.trim();
    if (slug.length > 80 || !/^[a-z0-9-]+$/.test(slug)) {
      return { error: 'Slug must be lowercase alphanumeric with hyphens.' };
    }
    const { data: existing } = await supabase
      .from('projects')
      .select('slug')
      .eq('id', id)
      .maybeSingle();
    const { error } = await supabase.from('projects').update({ slug }).eq('id', id);
    if (error) return { error: error.message };
    if (existing?.slug && existing.slug !== slug) revalidatePath(`/projects/${existing.slug}`);
    revalidatePath(`/projects/${slug}`);
  } else if (field === 'is_featured') {
    if (value !== 'true' && value !== 'false') return { error: 'Invalid value.' };
    const { error } = await supabase
      .from('projects')
      .update({ is_featured: value === 'true' })
      .eq('id', id);
    if (error) return { error: error.message };
  } else {
    return { error: 'Invalid field.' };
  }
  revalidatePath('/');
  revalidatePath('/projects');
  revalidatePath('/admin/projects');
  return { error: null };
}

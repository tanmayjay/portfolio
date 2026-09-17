'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { isGreenHue } from '@/lib/utils/colors';
import { themeSchema } from '@/lib/validation/theme';
import { navigationSchema } from '@/lib/validation/navigation';
import { zodFormError, type FieldIssue, type FormErrorState } from '@/lib/validation/form-error';
import { githubDisplaySchema } from '@/lib/validation/github-display';
import { GITHUB_DISPLAY_KEYS } from '@/lib/data/github-display';
import { THEME_PRESETS, isPresetKey, matchPreset, type ThemeArea } from '@/lib/brand/presets';

function isArea(v: unknown): v is ThemeArea {
  return v === 'frontend' || v === 'admin';
}

function revalidateThemes() {
  revalidatePath('/', 'layout');
  revalidatePath('/admin', 'layout');
  revalidatePath('/admin/theme');
}

export async function updateThemeAction(prevState: FormErrorState, formData: FormData) {
  await requireAdmin();
  const area = formData.get('area');
  if (!isArea(area)) return { error: 'Invalid theme area.' };
  const raw = {
    bg_base: formData.get('bg_base'),
    bg: formData.get('bg'),
    bg_raised: formData.get('bg_raised'),
    bg_card: formData.get('bg_card'),
    border: formData.get('border'),
    text: formData.get('text'),
    text_dim: formData.get('text_dim'),
    text_muted: formData.get('text_muted'),
    text_faint: formData.get('text_faint'),
    accent_about: formData.get('accent_about'),
    accent_experience: formData.get('accent_experience'),
    accent_education: formData.get('accent_education'),
    accent_services: formData.get('accent_services'),
    accent_products: formData.get('accent_products'),
    accent_blog: formData.get('accent_blog'),
    cta_green: formData.get('cta_green'),
  };
  const parsed = themeSchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid color.');
  if (!isGreenHue(parsed.data.cta_green)) return { error: 'CTA color must be green (hue 95-170).' };
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from('theme_settings')
    .select('id')
    .eq('area', area)
    .maybeSingle();
  if (existing) {
    const { error } = await supabase
      .from('theme_settings')
      .update(parsed.data)
      .eq('id', existing.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from('theme_settings').insert({ ...parsed.data, area });
    if (error) return { error: error.message };
  }
  revalidateThemes();
  redirect('/admin/theme');
}

export async function applyThemePresetAction(
  preset: string,
  scope: string,
): Promise<{
  error: string | null;
  issues?: FieldIssue[];
  applied?: { frontend: string; admin: string };
}> {
  await requireAdmin();
  if (!isPresetKey(preset)) return { error: 'Unknown preset.' };
  if (scope !== 'both' && !isArea(scope)) return { error: 'Invalid scope.' };
  const areas: ThemeArea[] = scope === 'both' ? ['frontend', 'admin'] : [scope];
  const supabase = await createClient();
  for (const area of areas) {
    const { error } = await supabase
      .from('theme_settings')
      .upsert({ ...THEME_PRESETS[preset].tokens, area }, { onConflict: 'area' });
    if (error) return { error: error.message };
  }
  revalidateThemes();
  // Re-read so the UI can confirm exactly what landed.
  const { data } = await supabase.from('theme_settings').select('area, *');
  const byArea = new Map((data ?? []).map((r) => [r.area, r]));
  return {
    error: null,
    applied: {
      frontend: matchPreset((byArea.get('frontend') as object) ?? {}),
      admin: matchPreset((byArea.get('admin') as object) ?? {}),
    },
  };
}

export async function createNavigationAction(prevState: FormErrorState, formData: FormData) {
  await requireAdmin();
  const raw = {
    label: formData.get('label'),
    href: formData.get('href'),
    item_type: formData.get('item_type'),
    display_order: 0,
    is_visible: formData.get('is_visible') === 'on',
    open_in_new_tab: formData.get('open_in_new_tab') === 'on',
  };
  const parsed = navigationSchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const supabase = await createClient();
  // New items append at the end; ordering is managed via drag-and-drop.
  const { data: last } = await supabase
    .from('navigation_items')
    .select('display_order')
    .order('display_order', { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase
    .from('navigation_items')
    .insert({ ...parsed.data, display_order: (last?.display_order ?? -1) + 1 });
  if (error) return { error: error.message };
  revalidatePath('/');
  revalidatePath('/admin/theme');
  redirect('/admin/theme');
}

export async function updateNavigationAction(
  id: string,
  prevState: FormErrorState,
  formData: FormData,
) {
  await requireAdmin();
  const raw = {
    label: formData.get('label'),
    href: formData.get('href'),
    item_type: formData.get('item_type'),
    display_order: 0,
    is_visible: formData.get('is_visible') === 'on',
    open_in_new_tab: formData.get('open_in_new_tab') === 'on',
  };
  const parsed = navigationSchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const supabase = await createClient();
  // display_order is managed via drag-and-drop — never overwritten here.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { display_order: _ignored, ...fields } = parsed.data;
  const { error } = await supabase.from('navigation_items').update(fields).eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/');
  revalidatePath('/admin/theme');
  redirect('/admin/theme');
}

export async function deleteNavigationAction(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from('navigation_items').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/');
  revalidatePath('/admin/theme');
}

export async function updateGitHubDisplayAction(prevState: FormErrorState, formData: FormData) {
  await requireAdmin();
  const raw = Object.fromEntries(GITHUB_DISPLAY_KEYS.map((k) => [k, formData.get(k) === 'on']));
  const parsed = githubDisplaySchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from('github_display_settings')
    .select('id')
    .limit(1)
    .maybeSingle();
  if (existing) {
    const { error } = await supabase
      .from('github_display_settings')
      .update(parsed.data)
      .eq('id', existing.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from('github_display_settings').insert(parsed.data);
    if (error) return { error: error.message };
  }
  revalidatePath('/', 'layout');
  revalidatePath('/admin/theme');
  redirect('/admin/theme');
}

export async function reorderNavigationAction(ids: string[]) {
  await requireAdmin();
  const ordered = [...new Set(ids.filter((id) => typeof id === 'string' && id.length > 0))].slice(
    0,
    100,
  );
  const supabase = await createClient();
  const results = await Promise.all(
    ordered.map((id, index) =>
      supabase.from('navigation_items').update({ display_order: index }).eq('id', id),
    ),
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) throw new Error(failed.error.message);
  revalidatePath('/');
  revalidatePath('/admin/theme');
}

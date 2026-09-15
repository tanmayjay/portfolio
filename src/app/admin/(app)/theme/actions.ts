'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { isGreenHue } from '@/lib/utils/colors';
import { themeSchema } from '@/lib/validation/theme';
import { navigationSchema } from '@/lib/validation/navigation';

export async function updateThemeAction(prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const raw = {
    bg_base: formData.get('bg_base'),
    accent_about: formData.get('accent_about'),
    accent_experience: formData.get('accent_experience'),
    accent_services: formData.get('accent_services'),
    accent_products: formData.get('accent_products'),
    accent_blog: formData.get('accent_blog'),
    cta_green: formData.get('cta_green'),
  };
  const parsed = themeSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid color.' };
  if (!isGreenHue(parsed.data.cta_green)) return { error: 'CTA color must be green (hue 95-170).' };
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from('theme_settings')
    .select('id')
    .limit(1)
    .maybeSingle();
  if (existing) {
    const { error } = await supabase
      .from('theme_settings')
      .update(parsed.data)
      .eq('id', existing.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from('theme_settings').insert(parsed.data);
    if (error) return { error: error.message };
  }
  revalidatePath('/');
  revalidatePath('/admin/theme');
  redirect('/admin/theme');
}

export async function createNavigationAction(
  prevState: { error: string | null },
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
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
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
  prevState: { error: string | null },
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
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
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

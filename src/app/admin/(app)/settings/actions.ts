'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { siteSchema } from '@/lib/validation/site';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

export async function updateSiteAction(prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const raw = {
    site_name: formData.get('site_name'),
    site_description: formData.get('site_description'),
    default_seo_title: formData.get('default_seo_title'),
    default_seo_description: formData.get('default_seo_description'),
    default_og_image_url: formData.get('default_og_image_url'),
    favicon_url: formData.get('favicon_url'),
  };
  const parsed = siteSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const supabase = await createClient();
  const { data: existing } = await supabase.from('site_settings').select('id').limit(1).maybeSingle();
  const payload = {
    site_name: parsed.data.site_name,
    site_description: toNull(parsed.data.site_description),
    default_seo_title: toNull(parsed.data.default_seo_title),
    default_seo_description: toNull(parsed.data.default_seo_description),
    default_og_image_url: toNull(parsed.data.default_og_image_url),
    favicon_url: toNull(parsed.data.favicon_url),
  };
  if (existing) {
    const { error } = await supabase.from('site_settings').update(payload).eq('id', existing.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from('site_settings').insert(payload);
    if (error) return { error: error.message };
  }
  revalidatePath('/');
  revalidatePath('/admin/settings');
  redirect('/admin/settings');
}

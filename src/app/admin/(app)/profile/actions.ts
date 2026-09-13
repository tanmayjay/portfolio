'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { profileSchema } from '@/lib/validation/profile';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

export async function updateProfileAction(prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const raw = {
    name: formData.get('name'),
    headline: formData.get('headline'),
    bio: formData.get('bio'),
    short_bio: formData.get('short_bio'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    location: formData.get('location'),
    profile_image_url: formData.get('profile_image_url'),
    github_url: formData.get('github_url'),
    linkedin_url: formData.get('linkedin_url'),
    twitter_url: formData.get('twitter_url'),
    website_url: formData.get('website_url'),
  };
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const d = parsed.data;
  const supabase = await createClient();
  const { data: existing } = await supabase.from('profiles').select('id').limit(1).maybeSingle();

  const payload = {
    name: d.name,
    headline: toNull(d.headline),
    bio: toNull(d.bio),
    short_bio: toNull(d.short_bio),
    email: toNull(d.email),
    phone: toNull(d.phone),
    location: toNull(d.location),
    profile_image_url: toNull(d.profile_image_url),
    github_url: toNull(d.github_url),
    linkedin_url: toNull(d.linkedin_url),
    twitter_url: toNull(d.twitter_url),
    website_url: toNull(d.website_url),
  };

  if (existing) {
    const { error } = await supabase.from('profiles').update(payload).eq('id', existing.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from('profiles').insert(payload);
    if (error) return { error: error.message };
  }
  revalidatePath('/');
  revalidatePath('/admin/profile');
  redirect('/admin/profile');
}

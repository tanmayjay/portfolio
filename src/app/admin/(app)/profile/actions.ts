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

const FIELDS = [
  'name',
  'nickname',
  'headline',
  'bio',
  'short_bio',
  'email',
  'phone',
  'location',
  'profile_image_url',
  'profile_image_storage_path',
  'github_url',
  'linkedin_url',
  'twitter_url',
  'website_url',
  'facebook_url',
  'instagram_url',
  'youtube_url',
  'wordpress_url',
  'medium_url',
  'devto_url',
  'stackoverflow_url',
  'dribbble_url',
] as const;

export async function updateProfileAction(prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const raw: Record<string, unknown> = {};
  for (const key of FIELDS) raw[key] = formData.get(key);
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const d = parsed.data;
  const supabase = await createClient();
  const { data: existing } = await supabase.from('profiles').select('id').limit(1).maybeSingle();

  const payload = {
    name: d.name,
    nickname: toNull(d.nickname),
    headline: toNull(d.headline),
    bio: toNull(d.bio),
    short_bio: toNull(d.short_bio),
    email: toNull(d.email),
    phone: toNull(d.phone),
    location: toNull(d.location),
    profile_image_url: toNull(d.profile_image_url),
    profile_image_storage_path: toNull(d.profile_image_storage_path),
    github_url: toNull(d.github_url),
    linkedin_url: toNull(d.linkedin_url),
    twitter_url: toNull(d.twitter_url),
    website_url: toNull(d.website_url),
    facebook_url: toNull(d.facebook_url),
    instagram_url: toNull(d.instagram_url),
    youtube_url: toNull(d.youtube_url),
    wordpress_url: toNull(d.wordpress_url),
    medium_url: toNull(d.medium_url),
    devto_url: toNull(d.devto_url),
    stackoverflow_url: toNull(d.stackoverflow_url),
    dribbble_url: toNull(d.dribbble_url),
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

'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { zodFormError, type FormErrorState } from '@/lib/validation/form-error';
import { profileSchema } from '@/lib/validation/profile';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

const FIELDS = [
  'name',
  'nickname',
  'display_name',
  'headline',
  'bio',
  'about_heading',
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
  'buymeacoffee_url',
  'patreon_url',
  'github_sponsors_url',
  'facebook_url',
  'instagram_url',
  'youtube_url',
  'wordpress_url',
  'medium_url',
  'devto_url',
  'stackoverflow_url',
  'dribbble_url',
  'upwork_url',
  'freelancer_url',
  'fiverr_url',
  'taplink_url',
  'qr_image_url',
  'qr_image_storage_path',
] as const;

export async function updateProfileAction(prevState: FormErrorState, formData: FormData) {
  await requireAdmin();
  const raw: Record<string, unknown> = {};
  for (const key of FIELDS) raw[key] = formData.get(key);
  raw.contact_widget_enabled = formData.get('contact_widget_enabled') === 'on';
  raw.qr_enabled = formData.get('qr_enabled') === 'on';
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) return zodFormError(parsed.error, 'Invalid input.');
  const d = parsed.data;
  const supabase = await createClient();
  const { data: existing } = await supabase.from('profiles').select('id').limit(1).maybeSingle();

  const fullPayload: Record<string, string | boolean | null> = {
    name: d.name,
    nickname: toNull(d.nickname),
    display_name: toNull(d.display_name),
    headline: toNull(d.headline),
    bio: toNull(d.bio),
    about_heading: toNull(d.about_heading),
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
    buymeacoffee_url: toNull(d.buymeacoffee_url),
    patreon_url: toNull(d.patreon_url),
    github_sponsors_url: toNull(d.github_sponsors_url),
    facebook_url: toNull(d.facebook_url),
    instagram_url: toNull(d.instagram_url),
    youtube_url: toNull(d.youtube_url),
    wordpress_url: toNull(d.wordpress_url),
    medium_url: toNull(d.medium_url),
    devto_url: toNull(d.devto_url),
    stackoverflow_url: toNull(d.stackoverflow_url),
    dribbble_url: toNull(d.dribbble_url),
    upwork_url: toNull(d.upwork_url),
    freelancer_url: toNull(d.freelancer_url),
    fiverr_url: toNull(d.fiverr_url),
    taplink_url: toNull(d.taplink_url),
    contact_widget_enabled: d.contact_widget_enabled ?? false,
    qr_image_url: toNull(d.qr_image_url),
    qr_image_storage_path: toNull(d.qr_image_storage_path),
    qr_enabled: d.qr_enabled ?? false,
  };

  // Progressive fallback for schema cache lag (migrations 007/008 not yet applied in Supabase).
  // If PostgREST reports a missing column, strip that column and retry.
  const payload: Record<string, string | boolean | null> = { ...fullPayload };
  for (let attempt = 0; attempt < 4; attempt++) {
    let error: { message: string } | null = null;
    if (existing) {
      const res = await supabase
        .from('profiles')
        .update(payload as never)
        .eq('id', existing.id);
      error = res.error as { message: string } | null;
    } else {
      const res = await supabase.from('profiles').insert(payload as never);
      error = res.error as { message: string } | null;
    }
    if (!error) break;
    const missing = error.message.match(/Could not find the '([^']+)' column/i)?.[1];
    if (missing && missing in payload) {
      delete payload[missing];
      // Also keep schema validator in sync for next attempt
      if (attempt === 3)
        return {
          error: `Database missing column '${missing}'. Please apply pending migrations in supabase/migrations/ (Supabase SQL editor or \`supabase migration up\`), then retry.`,
        };
      continue;
    }
    return { error: error.message };
  }
  revalidatePath('/');
  revalidatePath('/admin/profile');
  redirect('/admin/profile');
}

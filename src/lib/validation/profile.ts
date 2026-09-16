import { z } from 'zod';

import { isAllowedTaplinkUrl } from '@/lib/taplink';

const urlField = z.string().trim().url().optional().or(z.literal(''));

export const profileSchema = z.object({
  name: z.string().trim().min(1).max(200),
  nickname: z.string().trim().max(40).optional().or(z.literal('')),
  display_name: z.string().trim().max(120).optional().or(z.literal('')),
  headline: z.string().trim().max(200).optional().or(z.literal('')),
  bio: z.string().trim().max(5000).optional().or(z.literal('')),
  about_heading: z.string().trim().max(200).optional().or(z.literal('')),
  short_bio: z.string().trim().max(500).optional().or(z.literal('')),
  email: z.string().trim().email().max(255).optional().or(z.literal('')),
  phone: z.string().trim().max(50).optional().or(z.literal('')),
  location: z.string().trim().max(200).optional().or(z.literal('')),
  profile_image_url: urlField,
  profile_image_storage_path: z.string().trim().max(500).optional().or(z.literal('')),
  github_url: urlField,
  linkedin_url: urlField,
  twitter_url: urlField,
  website_url: urlField,
  buymeacoffee_url: urlField,
  patreon_url: urlField,
  github_sponsors_url: urlField,
  facebook_url: urlField,
  instagram_url: urlField,
  youtube_url: urlField,
  wordpress_url: urlField,
  medium_url: urlField,
  devto_url: urlField,
  stackoverflow_url: urlField,
  dribbble_url: urlField,
  taplink_url: urlField.refine((v) => isAllowedTaplinkUrl(v ?? ''), {
    message: 'Taplink URL must be an https://taplink.cc link.',
  }),
  qr_image_url: urlField,
  qr_image_storage_path: z.string().trim().max(500).optional().or(z.literal('')),
});

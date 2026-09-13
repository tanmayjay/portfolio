import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().trim().min(1).max(200),
  headline: z.string().trim().max(200).optional().or(z.literal('')),
  bio: z.string().trim().max(5000).optional().or(z.literal('')),
  short_bio: z.string().trim().max(500).optional().or(z.literal('')),
  email: z.string().trim().email().max(255).optional().or(z.literal('')),
  phone: z.string().trim().max(50).optional().or(z.literal('')),
  location: z.string().trim().max(200).optional().or(z.literal('')),
  profile_image_url: z.string().trim().url().optional().or(z.literal('')),
  github_url: z.string().trim().url().optional().or(z.literal('')),
  linkedin_url: z.string().trim().url().optional().or(z.literal('')),
  twitter_url: z.string().trim().url().optional().or(z.literal('')),
  website_url: z.string().trim().url().optional().or(z.literal('')),
});

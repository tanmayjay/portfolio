-- 007_profile_socials.sql
-- Add extended social/contact URLs to profiles (admin profile form expansion).

alter table profiles
  add column if not exists facebook_url text,
  add column if not exists instagram_url text,
  add column if not exists youtube_url text,
  add column if not exists wordpress_url text,
  add column if not exists medium_url text,
  add column if not exists devto_url text,
  add column if not exists stackoverflow_url text,
  add column if not exists dribbble_url text,
  add column if not exists profile_image_storage_path text;

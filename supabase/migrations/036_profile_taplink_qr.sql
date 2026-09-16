-- 036_profile_taplink_qr.sql
-- Taplink floating-widget URL + visiting-card QR image for profiles.
-- taplink_url is rendered as a sandboxed floating widget (never in
-- footer/hero/contact social lists); qr_* backs the contact QR card.

alter table profiles
  add column if not exists taplink_url text,
  add column if not exists qr_image_url text,
  add column if not exists qr_image_storage_path text;

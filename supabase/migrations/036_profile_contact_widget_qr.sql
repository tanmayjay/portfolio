-- 036_profile_contact_widget_qr.sql
-- Contact-links widget + visiting-card QR for profiles.
-- taplink_url is a plain social link (widget and contact page only,
-- never footer/hero). contact_widget_enabled gates the floating widget;
-- qr_enabled gates the QR on /contact and /cv.

alter table profiles
  add column if not exists taplink_url text,
  add column if not exists qr_image_url text,
  add column if not exists qr_image_storage_path text,
  add column if not exists contact_widget_enabled boolean not null default false,
  add column if not exists qr_enabled boolean not null default false;

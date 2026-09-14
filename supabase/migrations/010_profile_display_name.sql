-- 010_profile_display_name.sql
-- Admin display name for profiles. When set, the admin Topbar shows it
-- instead of the login email. Nullable — blank falls back to email.

alter table profiles
  add column if not exists display_name text;

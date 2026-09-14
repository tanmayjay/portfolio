-- 008_profile_nickname.sql
-- Add preferred nickname to profiles (shown alongside full name, does not replace it).

alter table profiles
  add column if not exists nickname text;

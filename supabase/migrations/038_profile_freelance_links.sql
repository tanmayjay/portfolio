-- 038_profile_freelance_links.sql
-- Freelance marketplace links for profiles. Shown in the footer (after
-- Dribbble) and on /contact Elsewhere when set — never in the hero.

alter table profiles
  add column if not exists upwork_url text,
  add column if not exists freelancer_url text,
  add column if not exists fiverr_url text;

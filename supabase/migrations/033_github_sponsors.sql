-- 033_github_sponsors.sql
-- GitHub Sponsors URL on the profile singleton.
-- Rendered in the footer, llms.txt, and the support cards (home + blog).
-- Plain public link (no API, no secrets). No new RLS policies:
-- reads via existing "public can read profiles" and writes via
-- "authenticated full access profiles".

alter table profiles
  add column if not exists github_sponsors_url text;

comment on column profiles.github_sponsors_url is 'GitHub Sponsors page URL, e.g. https://github.com/sponsors/handle';

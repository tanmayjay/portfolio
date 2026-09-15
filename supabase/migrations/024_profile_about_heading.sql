-- 024_profile_about_heading.sql
-- Customizable About section heading (was hardcoded in the homepage).
-- Nullable: empty falls back to the default heading in code.

alter table profiles add column if not exists about_heading text;

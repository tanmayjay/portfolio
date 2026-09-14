-- 017_site_hero_quotes.sql
-- Rotating hero quotes shown under the headline on the homepage.
-- Stored as an ordered array; empty/NULL falls back to built-in defaults in code.

alter table site_settings
  add column if not exists hero_quotes text[];

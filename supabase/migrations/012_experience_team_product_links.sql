-- 012_experience_team_product_links.sql
-- Optional team / product attribution per experience entry. Names render as
-- plain text; when the matching _url is set the name becomes an outbound link.
-- Nullable with no backfill: existing rows read as "not provided".

alter table experiences
  add column if not exists team_name text,
  add column if not exists team_url text,
  add column if not exists product_name text,
  add column if not exists product_url text;

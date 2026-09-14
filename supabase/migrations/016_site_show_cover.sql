-- 016_site_show_cover.sql
-- Toggle for the homepage hero cover. When false, the hero stays
-- single-column even if a cover image is stored.

alter table site_settings
  add column if not exists show_cover boolean not null default true;

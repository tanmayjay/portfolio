-- 012_site_cover.sql
-- Homepage hero cover image (site_settings). Optional — hero stays
-- single-column when unset. URL + storage path mirror the profile
-- photo pattern (upload to avatars bucket, path prefix "cover").

alter table site_settings
  add column if not exists cover_image_url text;

alter table site_settings
  add column if not exists cover_image_storage_path text;

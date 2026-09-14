-- 011_site_brand.sql
-- Header brand controls: logo image + logo/name/both mode.
-- Defaults preserve the current look (name only); logo ships with the
-- repo lockup at public/logo.svg so switching to logo just works.

alter table site_settings
  add column if not exists logo_url text default '/logo.svg';

alter table site_settings
  add column if not exists header_brand_mode text not null default 'name';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'chk_site_header_brand_mode'
  ) then
    alter table site_settings
      add constraint chk_site_header_brand_mode
      check (header_brand_mode in ('logo', 'name', 'both'));
  end if;
end
$$;

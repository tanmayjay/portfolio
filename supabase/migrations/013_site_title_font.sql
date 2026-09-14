-- 013_site_title_font.sql
-- Header title font for the site name. Default 'signature' preserves
-- the current script look. Allowed: signature, serif, modern, classic,
-- mono, clean (see src/lib/brand/title-fonts.ts).

alter table site_settings
  add column if not exists header_title_font text not null default 'signature';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'chk_site_header_title_font'
  ) then
    alter table site_settings
      add constraint chk_site_header_title_font
      check (header_title_font in ('signature', 'serif', 'modern', 'classic', 'mono', 'clean'));
  end if;
end
$$;

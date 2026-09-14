-- 014_site_title_font_scripts.sql
-- Widen header_title_font to the new script options
-- (see src/lib/brand/title-fonts.ts).

alter table site_settings
  drop constraint if exists chk_site_header_title_font;

alter table site_settings
  add constraint chk_site_header_title_font
  check (
    header_title_font in (
      'signature',
      'script-allura',
      'script-parisienne',
      'script-alex',
      'script-pinyon',
      'serif',
      'modern',
      'classic',
      'mono',
      'clean'
    )
  );

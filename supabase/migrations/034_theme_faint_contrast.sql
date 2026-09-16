-- 034_theme_faint_contrast.sql
-- PageSpeed contrast audit: text-faint #6f6d68 on dark surfaces (#121214 /
-- #17171a / #1b1b1e) only reaches ~3.3-3.6:1, below the 4.5:1 WCAG AA bar
-- for normal text. Same story for midnight's #5f6b85. Bump both past 4.5:1
-- on every surface while keeping faint visibly dimmer than text-muted.

alter table theme_settings alter column text_faint set default '#9a9892';

-- Dark preset rows still on the old faint value.
update theme_settings set text_faint = '#9a9892' where lower(text_faint) = '#6f6d68';

-- Midnight preset rows still on the old faint value.
update theme_settings set text_faint = '#8f98ae' where lower(text_faint) = '#5f6b85';

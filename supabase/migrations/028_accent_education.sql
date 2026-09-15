-- 028_accent_education.sql
-- Dedicated accent for the Education section cards, mirroring the
-- experience-card treatment with a distinct lavender animation.

alter table theme_settings
  add column if not exists accent_education text not null default '#9b8ec4';

-- Backfill existing rows that got the default via the column default
-- but ensure explicit value in case of older defaults.
update theme_settings
set accent_education = '#9b8ec4'
where accent_education is null or accent_education = '';

-- Keep seed parity: frontend + admin get the new accent.
update theme_settings
set accent_education = case
  when area = 'admin' then '#9b8ec4'
  else '#9b8ec4'
end
where accent_education = '#9b8ec4';

-- Light preset override example (applied via presets, not DB default):
-- light.accent_education is '#6b4db2'; runtime tokensToVars handles it.

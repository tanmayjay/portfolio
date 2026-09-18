-- 041_cv_professional_summary.sql
-- Optional professional summary shown atop the CV page before Experience.

alter table cv_settings
  add column if not exists professional_summary text;

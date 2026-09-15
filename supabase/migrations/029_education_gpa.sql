-- 029_education_gpa.sql
-- Add GPA/CGPA support to education entries.
-- Displayed on frontend as "CGPA 3.50 / 4.00" when entered.

alter table education
  add column if not exists gpa numeric(4,2) check (gpa >= 0 and gpa <= 10),
  add column if not exists gpa_scale numeric(4,2) check (gpa_scale > 0 and gpa_scale <= 10);

-- Ensure scale defaults to 4 when gpa is set but scale is null
-- (handled in app logic, not DB default to keep null = no display).

comment on column education.gpa is 'CGPA/GPA value, e.g. 3.50';
comment on column education.gpa_scale is 'Scale/divisor, e.g. 4 or 10 — displayed as "3.50 / 4.00"';

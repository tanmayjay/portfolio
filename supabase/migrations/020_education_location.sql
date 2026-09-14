-- 020_education_location.sql
-- Institutions get a location (e.g. "Dhaka, Bangladesh"), shown on the
-- homepage qualifications timeline and the CV page, like experience.

alter table education add column if not exists location text;

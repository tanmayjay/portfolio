-- 021_skills_description.sql
-- Skills get an optional description for the frontend tooltip.
-- Icon field already exists but was never surfaced — tooltip will now
-- show icon, years and category alongside the description.

alter table skills add column if not exists description text;

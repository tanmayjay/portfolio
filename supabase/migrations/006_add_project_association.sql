-- 006_add_project_association.sql
-- Add attach URL and associated company/institute to projects per request:
-- "add support for attach URL and show it also associated company, institute where it is related or personal if not any"
-- Also precedence: About -> Experience -> Projects -> Skills -> Services -> Blog

alter table projects add column if not exists project_url text;
alter table projects add column if not exists associated_with text;

comment on column projects.project_url is 'Attach URL (live demo, case study, repo, etc.)';
comment on column projects.associated_with is 'Company / institute association or null for personal';

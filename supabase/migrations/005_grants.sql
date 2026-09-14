-- 005_grants.sql
-- GRANT privileges required for RLS to work with anon/authenticated
-- Without these, RLS policies evaluate but relation grants block access (42501)
-- Source: fix discovered during local supabase start (supabase/db reset)

grant usage on schema public to anon, authenticated, service_role;

-- anon: read-only (public content). authenticated (single-admin v1):
-- full DML so RLS "authenticated full access" policies can actually write.
-- Without these, writes fail with 42501 permission denied for table <name>.
grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;

grant usage, select on all sequences in schema public to anon;
grant usage, select, update on all sequences in schema public to authenticated;
grant all on all sequences in schema public to service_role;

-- Future tables
alter default privileges in schema public grant select on tables to anon;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- Storage
grant select on table storage.objects to anon, authenticated;
grant all on table storage.objects to service_role;
grant select on table storage.buckets to anon, authenticated;
grant all on table storage.buckets to service_role;

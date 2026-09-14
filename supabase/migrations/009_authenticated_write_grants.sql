-- 009_authenticated_write_grants.sql
-- Fix 42501 "permission denied for table <name>" on admin writes.
-- 005_grants.sql gave authenticated only SELECT, so RLS "authenticated
-- full access" policies could never INSERT/UPDATE/DELETE via the anon-key
-- Server Action client. Grant DML to authenticated; keep anon read-only.
-- Also fixes 005 for fresh installs — this file fixes existing databases.

grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;

grant usage, select on all sequences in schema public to anon;
grant usage, select, update on all sequences in schema public to authenticated;
grant all on all sequences in schema public to service_role;

alter default privileges in schema public grant select on tables to anon;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to anon;
alter default privileges in schema public grant usage, select, update on sequences to authenticated;
alter default privileges in schema public grant all on sequences to service_role;

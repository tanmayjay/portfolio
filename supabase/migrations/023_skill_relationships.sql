-- 023_skill_relationships.sql
-- Junction tables attaching skills to projects, experiences, education
-- and services (which skill was used/learned where). Mirrors the
-- post_categories / post_tags pattern: composite PK + cascade deletes.

-- ── project_skills ───────────────────────────────────────────────
create table if not exists project_skills (
  project_id uuid not null references projects(id) on delete cascade,
  skill_id uuid not null references skills(id) on delete cascade,
  primary key (project_id, skill_id)
);

-- ── experience_skills ────────────────────────────────────────────
create table if not exists experience_skills (
  experience_id uuid not null references experiences(id) on delete cascade,
  skill_id uuid not null references skills(id) on delete cascade,
  primary key (experience_id, skill_id)
);

-- ── education_skills ─────────────────────────────────────────────
create table if not exists education_skills (
  education_id uuid not null references education(id) on delete cascade,
  skill_id uuid not null references skills(id) on delete cascade,
  primary key (education_id, skill_id)
);

-- ── service_skills ───────────────────────────────────────────────
create table if not exists service_skills (
  service_id uuid not null references services(id) on delete cascade,
  skill_id uuid not null references skills(id) on delete cascade,
  primary key (service_id, skill_id)
);

-- ── RLS ──────────────────────────────────────────────────────────
alter table project_skills enable row level security;
alter table experience_skills enable row level security;
alter table education_skills enable row level security;
alter table service_skills enable row level security;

create policy "public can read project_skills" on project_skills for select using (true);
create policy "public can read experience_skills" on experience_skills for select using (true);
create policy "public can read education_skills" on education_skills for select using (true);
create policy "public can read service_skills" on service_skills for select using (true);

create policy "authenticated full access project_skills" on project_skills for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access experience_skills" on experience_skills for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access education_skills" on education_skills for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access service_skills" on service_skills for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

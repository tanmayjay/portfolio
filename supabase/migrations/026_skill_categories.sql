-- 026_skill_categories.sql
-- Skill categories become data-driven (managed from Admin → Skills →
-- Category Management) instead of a hardcoded enum. Existing category
-- values are preserved as slugs; display_order keeps the current
-- alphabetical card order.

create table if not exists skill_categories (
  slug text primary key,
  label text not null,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists set_updated_at_skill_categories on skill_categories;
create trigger set_updated_at_skill_categories before update on skill_categories for each row execute function handle_updated_at();

insert into skill_categories (slug, label, display_order) values
  ('ai', 'AI', 0),
  ('architecture', 'Architecture', 1),
  ('backend', 'Backend', 2),
  ('databases', 'Databases', 3),
  ('devops', 'DevOps', 4),
  ('frontend', 'Frontend', 5),
  ('integration', 'Integration', 6),
  ('languages', 'Languages', 7),
  ('performance', 'Performance', 8),
  ('testing', 'Testing', 9),
  ('wordpress', 'WordPress', 10)
on conflict (slug) do update set label = excluded.label;

alter table skills drop constraint if exists chk_skill_category;
alter table skills add constraint skills_category_fkey
  foreign key (category) references skill_categories(slug) on update cascade;

alter table skill_categories enable row level security;
create policy "public can read skill_categories" on skill_categories for select using (true);
create policy "authenticated full access skill_categories" on skill_categories for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

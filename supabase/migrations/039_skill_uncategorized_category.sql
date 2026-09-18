-- 039_skill_uncategorized_category.sql
-- Default fallback category for skills orphaned by a category delete.
-- Slug `uncategorized` with frontend label `Other` so the homepage
-- toolbox renders those skills on the OTHER card. Sorted last via
-- a high display_order. Admin code also ensures this row exists at
-- delete time, so this insert is the backfill + fresh-DB default.

insert into skill_categories (slug, label, display_order) values
  ('uncategorized', 'Other', 999)
on conflict (slug) do nothing;

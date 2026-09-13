-- 002_rls_policies.sql
-- Row Level Security — public reads only for published/visible; admin (authenticated) full access
-- Source: prd/prd.md:907, prd/technical_implementation_plan.md:736, AGENTS.md:259

-- Enable RLS on all tables
alter table profiles enable row level security;
alter table experiences enable row level security;
alter table education enable row level security;
alter table skills enable row level security;
alter table projects enable row level security;
alter table services enable row level security;
alter table products enable row level security;
alter table posts enable row level security;
alter table categories enable row level security;
alter table tags enable row level security;
alter table post_categories enable row level security;
alter table post_tags enable row level security;
alter table certifications enable row level security;
alter table contact_messages enable row level security;
alter table site_settings enable row level security;
alter table navigation_items enable row level security;
alter table theme_settings enable row level security;
alter table cv_settings enable row level security;

-- Helper: drop existing policies if re-running
do $$ declare r record; begin for r in select policyname, tablename from pg_policies where schemaname='public' loop execute format('drop policy if exists %I on %I', r.policyname, r.tablename); end loop; end $$;

-- ── Public read policies (anon + authenticated can SELECT public content) ──

-- profiles / site / theme / cv — public read
create policy "public can read profiles" on profiles for select using (true);
create policy "public can read site_settings" on site_settings for select using (true);
create policy "public can read theme_settings" on theme_settings for select using (true);
create policy "public can read cv_settings" on cv_settings for select using (true);

-- navigation: only visible items publicly readable
create policy "public can read visible navigation" on navigation_items for select using (is_visible = true);

-- experiences / education / skills / certifications / projects — public read
create policy "public can read experiences" on experiences for select using (true);
create policy "public can read education" on education for select using (true);
create policy "public can read skills" on skills for select using (true);
create policy "public can read certifications" on certifications for select using (true);
create policy "public can read projects" on projects for select using (true);

-- services / products — only visible / appropriate handling (services visibility; products always readable)
create policy "public can read visible services" on services for select using (is_visible = true);
create policy "public can read products" on products for select using (true);

-- categories / tags / junctions — public read
create policy "public can read categories" on categories for select using (true);
create policy "public can read tags" on tags for select using (true);
create policy "public can read post_categories" on post_categories for select using (true);
create policy "public can read post_tags" on post_tags for select using (true);

-- posts — only published publicly
create policy "public can read published posts" on posts for select using (status = 'published');

-- contact_messages — NO public read or direct write (via Server Action + service_role only)

-- ── Authenticated (admin) full access ──
-- Single-admin v1: any authenticated user is admin (prd/prd.md:1248).
-- Future-proof: replace with role check when RBAC added.

create policy "authenticated full access profiles" on profiles for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access experiences" on experiences for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access education" on education for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access skills" on skills for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access projects" on projects for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access services" on services for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access products" on products for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access posts" on posts for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access categories" on categories for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access tags" on tags for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access post_categories" on post_categories for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access post_tags" on post_tags for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access certifications" on certifications for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access contact_messages" on contact_messages for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access site_settings" on site_settings for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access navigation_items" on navigation_items for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access theme_settings" on theme_settings for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "authenticated full access cv_settings" on cv_settings for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

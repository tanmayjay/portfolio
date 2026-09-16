-- 035_github_display_settings.sql
-- Singleton controlling which GitHub panel blocks render on the homepage.
-- Missing row (or all-true row) means "show everything" — the frontend
-- treats null the same as defaults, so no seed row is required.

create table if not exists github_display_settings (
  id uuid primary key default gen_random_uuid(),
  show_section boolean not null default true,
  show_pinned boolean not null default true,
  show_recent boolean not null default true,
  show_top boolean not null default true,
  show_heatmap boolean not null default true,
  show_languages boolean not null default true,
  show_pull_requests boolean not null default true,
  show_activity boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_updated_at_github_display_settings on github_display_settings;
create trigger set_updated_at_github_display_settings before update on github_display_settings for each row execute function handle_updated_at();

alter table github_display_settings enable row level security;

drop policy if exists "public can read github_display_settings" on github_display_settings;
create policy "public can read github_display_settings" on github_display_settings for select using (true);

drop policy if exists "authenticated full access github_display_settings" on github_display_settings;
create policy "authenticated full access github_display_settings" on github_display_settings for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

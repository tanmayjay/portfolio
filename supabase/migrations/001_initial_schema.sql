-- 001_initial_schema.sql
-- Portfolio & Blog Platform — initial schema
-- Source: prd/prd.md:610, prd/technical_implementation_plan.md:324, prd/ULTIMATE_IMPLEMENTATION_PLAN.md:3
-- Generated: 2026-09-14 from docs/cv/Profile.md + docs/cv/Tanmay_Kirtania_Resume_Automattic_v4.md

-- Extensions
create extension if not exists "pgcrypto";

-- Updated-at trigger helper
create or replace function handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- ── profiles (singleton, one row enforced via app) ─────────────
create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  headline text,
  bio text,
  short_bio text,
  email text,
  phone text,
  location text,
  profile_image_url text,
  resume_url text,
  github_url text,
  linkedin_url text,
  twitter_url text,
  website_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists set_updated_at_profiles on profiles;
create trigger set_updated_at_profiles before update on profiles for each row execute function handle_updated_at();

-- ── experiences ────────────────────────────────────────────────
create table if not exists experiences (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  position text not null,
  employment_type text,
  location text,
  start_date date not null,
  end_date date,
  is_current boolean not null default false,
  summary text,
  description text,
  company_url text,
  company_logo_url text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_experience_dates check (end_date is null or start_date <= end_date),
  constraint chk_experience_current check (not is_current or end_date is null)
);
drop trigger if exists set_updated_at_experiences on experiences;
create trigger set_updated_at_experiences before update on experiences for each row execute function handle_updated_at();

-- ── education ──────────────────────────────────────────────────
create table if not exists education (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  degree text not null,
  field text,
  start_date date,
  end_date date,
  description text,
  institution_url text,
  logo_url text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists set_updated_at_education on education;
create trigger set_updated_at_education before update on education for each row execute function handle_updated_at();

-- ── skills ─────────────────────────────────────────────────────
create table if not exists skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'other',
  icon text,
  years_experience numeric,
  is_featured boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_skill_category check (category in ('languages','frontend','backend','frameworks','databases','devops','ai','tools','other'))
);
drop trigger if exists set_updated_at_skills on skills;
create trigger set_updated_at_skills before update on skills for each row execute function handle_updated_at();

-- ── projects ───────────────────────────────────────────────────
create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  short_description text,
  description text,
  image_url text,
  github_url text,
  live_url text,
  status text not null default 'completed',
  start_date date,
  end_date date,
  is_featured boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists set_updated_at_projects on projects;
create trigger set_updated_at_projects before update on projects for each row execute function handle_updated_at();

-- ── services ───────────────────────────────────────────────────
create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  image_url text,
  cta_label text,
  cta_url text,
  display_order integer not null default 0,
  is_featured boolean not null default false,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists set_updated_at_services on services;
create trigger set_updated_at_services before update on services for each row execute function handle_updated_at();

-- ── products ───────────────────────────────────────────────────
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  image_url text,
  cta_label text,
  cta_url text,
  display_order integer not null default 0,
  is_featured boolean not null default false,
  status text not null default 'live' check (status in ('beta','live','sunset')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists set_updated_at_products on products;
create trigger set_updated_at_products before update on products for each row execute function handle_updated_at();

-- ── posts ──────────────────────────────────────────────────────
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  content text,
  featured_image_url text,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  seo_title text,
  seo_description text,
  og_image_url text,
  canonical_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists set_updated_at_posts on posts;
create trigger set_updated_at_posts before update on posts for each row execute function handle_updated_at();

-- ── categories ─────────────────────────────────────────────────
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists set_updated_at_categories on categories;
create trigger set_updated_at_categories before update on categories for each row execute function handle_updated_at();

-- ── tags ───────────────────────────────────────────────────────
create table if not exists tags (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists set_updated_at_tags on tags;
create trigger set_updated_at_tags before update on tags for each row execute function handle_updated_at();

-- ── post_categories ────────────────────────────────────────────
create table if not exists post_categories (
  post_id uuid not null references posts(id) on delete cascade,
  category_id uuid not null references categories(id) on delete cascade,
  primary key (post_id, category_id)
);

-- ── post_tags ──────────────────────────────────────────────────
create table if not exists post_tags (
  post_id uuid not null references posts(id) on delete cascade,
  tag_id uuid not null references tags(id) on delete cascade,
  primary key (post_id, tag_id)
);

-- ── certifications ─────────────────────────────────────────────
create table if not exists certifications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  issuer text,
  issue_date date,
  expiry_date date,
  credential_url text,
  credential_id text,
  description text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists set_updated_at_certifications on certifications;
create trigger set_updated_at_certifications before update on certifications for each row execute function handle_updated_at();

-- ── contact_messages ───────────────────────────────────────────
create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  status text not null default 'new' check (status in ('new','read','replied','archived')),
  created_at timestamptz not null default now()
);

-- ── site_settings (singleton) ──────────────────────────────────
create table if not exists site_settings (
  id uuid primary key default gen_random_uuid(),
  site_name text not null default 'Tanmay Kirtania',
  site_description text,
  default_seo_title text,
  default_seo_description text,
  default_og_image_url text,
  favicon_url text,
  logo_url text default '/logo.svg',
  header_brand_mode text not null default 'name',
  header_title_font text not null default 'signature',
  cover_image_url text,
  cover_image_storage_path text,
  show_cover boolean not null default true,
  hero_quotes text[],
  terminal_user text,
  terminal_commands jsonb,
  show_terminal boolean not null default true,
  updated_at timestamptz not null default now(),
  constraint chk_site_header_brand_mode check (header_brand_mode in ('logo','name','both')),
  constraint chk_site_header_title_font check (header_title_font in ('signature','script-allura','script-parisienne','script-alex','script-pinyon','serif','modern','classic','mono','clean'))
);
drop trigger if exists set_updated_at_site_settings on site_settings;
create trigger set_updated_at_site_settings before update on site_settings for each row execute function handle_updated_at();

-- ── navigation_items ───────────────────────────────────────────
create table if not exists navigation_items (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  href text not null,
  item_type text not null default 'route' check (item_type in ('route','anchor','external')),
  display_order integer not null default 0,
  is_visible boolean not null default true,
  open_in_new_tab boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists set_updated_at_navigation_items on navigation_items;
create trigger set_updated_at_navigation_items before update on navigation_items for each row execute function handle_updated_at();

-- ── theme_settings (singleton) ─────────────────────────────────
create table if not exists theme_settings (
  id uuid primary key default gen_random_uuid(),
  bg_base text not null default '#121214',
  accent_about text not null default '#7d9c8a',
  accent_experience text not null default '#e0a458',
  accent_services text not null default '#6c8ee0',
  accent_products text not null default '#c97fd1',
  accent_blog text not null default '#5fb8c9',
  cta_green text not null default '#3ecf76',
  updated_at timestamptz not null default now()
);
drop trigger if exists set_updated_at_theme_settings on theme_settings;
create trigger set_updated_at_theme_settings before update on theme_settings for each row execute function handle_updated_at();

-- ── cv_settings (singleton) ────────────────────────────────────
create table if not exists cv_settings (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Tanmay Kirtania — CV',
  subtitle text,
  pdf_storage_path text,
  pdf_url text,
  seo_title text,
  seo_description text,
  is_indexable boolean not null default true,
  updated_at timestamptz not null default now()
);
drop trigger if exists set_updated_at_cv_settings on cv_settings;
create trigger set_updated_at_cv_settings before update on cv_settings for each row execute function handle_updated_at();

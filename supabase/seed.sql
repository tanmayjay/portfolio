-- seed.sql — Tanmay Kirtania portfolio seed
-- Derived from docs/cv/Profile.md + docs/cv/Tanmay_Kirtania_Resume_Automattic_v4.md
-- Run: psql $DATABASE_URL -f supabase/seed.sql  OR  Supabase SQL Editor
-- Idempotent: truncates are avoided; inserts use ON CONFLICT where possible.
-- Re-run safe — delete-then-insert for singleton tables handled with delete.

-- ── Cleanup for re-seed (singletons + deterministic slugs) ──
delete from post_tags;
delete from post_categories;
delete from posts;
delete from tags;
delete from categories;
delete from certifications;
delete from skills;
delete from skill_categories;
delete from education;
delete from experiences;
delete from projects;
delete from services;
delete from products;
delete from navigation_items;
delete from profiles;
delete from site_settings;
delete from theme_settings;
delete from cv_settings;

-- ── profiles (singleton) ──────────────────────────────────────
insert into profiles (name, headline, bio, short_bio, email, phone, location, github_url, linkedin_url, website_url) values (
  'Tanmay Kirtania',
  'Software Engineer — WordPress, WooCommerce & Full-Stack (PHP / JavaScript)',
  'I''m a full-stack engineer with 6+ years of experience building products in the WordPress and WooCommerce ecosystem. I''ve spent most of my career working deep in the platform — building plugins, integrations, and features used by millions of websites. Most recently at OptinMonster (Awesome Motive), I owned features end-to-end across a product with 1M+ active users — from AI-powered brand detection and Gutenberg/FSE rebuilds to analytics exports handling 20k+ rows and 5k+ campaigns. Previously I was part of the core engineering team behind Dokan, a widely used WooCommerce multivendor marketplace plugin, and WP ERP (CRM, HRM, Accounting). I use AI across planning, architecture, implementation, testing and review — as a capable partner, with human judgment in the loop for security, payments and database changes. Day-to-day: PHP, WordPress, Gutenberg, Laravel, Node.js, React, Vue, TypeScript, REST APIs, CI/CD with GitHub Actions.',
  'Full-stack engineer — 6+ years in WordPress & WooCommerce. OptinMonster (1M+ users), Dokan marketplace, WP ERP. PHP / Gutenberg / React / Vue / TypeScript.',
  'jktanmay@gmail.com',
  '+8801635163278',
  'Tejgaon, Dhaka 1215, Bangladesh',
  'https://github.com/tanmayjay',
  'https://www.linkedin.com/in/ijtanmay',
  'https://jktanmay.com'
);

-- ── experiences (4 distinct roles, newest first via display_order 0..3) ──
insert into experiences (company, position, employment_type, location, start_date, end_date, is_current, summary, description, company_url, display_order) values
(
  'Awesome Motive, Inc. — OptinMonster',
  'Full Stack Developer',
  'Full-time',
  'Remote — West Palm Beach, FL, USA',
  '2023-04-01',
  null,
  true,
  'Own features end-to-end across the OptinMonster WordPress/WooCommerce platform (1M+ active users).',
  E'• Architect and release core features end-to-end across the OptinMonster WordPress/WooCommerce platform (1M+ active users), spanning custom PHP REST endpoints, WooCommerce hooks, and React-based Gutenberg admin UI.\n• Co-led the end-to-end rebuild of optinmonster.com on a Gutenberg-based Full Site Editing (FSE) WordPress theme, developing a supporting core plugin and backend architecture to power the company''s main marketing site.\n• Architected and built AI Campaigns and Brand Magic features, allowing the product to scan user sites for branding elements (colors, fonts, identity) and dynamically generate on-brand campaign assets.\n• Engineered the Multiple Campaign Views feature utilizing React and WordPress REST API, eliminating legacy limits to enable unlimited views per campaign.\n• Led the migration of the Account Dashboard and Campaign Analytics to Vue 3 (TypeScript, Vite, Pinia), implementing performant CSV exports for 20,000+ data rows.\n• Developed high-performance multi-condition filtering and sorting mechanisms optimized for accounts managing 5,000+ active campaigns.\n• Maintained third-party payment integrations and automated CI/CD workflows using GitHub Actions, Playwright E2E tests, and staging automation to ensure high-frequency release stability.\n• Actively conduct code reviews, mentor peers, and collaborate asynchronously with a global engineering team.',
  'https://optinmonster.com',
  0
),
(
  'weDevs — Dokan Multivendor Marketplace',
  'Software Engineer',
  'Full-time',
  'Dhaka, Bangladesh',
  '2021-07-01',
  '2023-03-31',
  false,
  'Lead developer for Dokan — a widely used WooCommerce multivendor marketplace plugin.',
  E'• Served as lead developer for the Dokan Stripe Express integration, building custom checkout flows and backend payment processing via Stripe Connect for marketplace vendors.\n• Maintained core features for Dokan Multivendor Marketplace, ensuring backward compatibility across diverse WordPress and WooCommerce versions.\n• Developed custom REST API endpoints, hooks, and filters tailored to complex marketplace and vendor management workflows.',
  'https://wedevs.com/dokan/',
  1
),
(
  'weDevs — WP ERP (Accounting)',
  'Software Engineer & Team Lead',
  'Full-time',
  'Dhaka, Bangladesh',
  '2021-01-01',
  '2021-06-30',
  false,
  'Promoted to Team Lead of the Accounting module for WP ERP (CRM, HRM, Accounting).',
  E'• Promoted to Team Lead of the Accounting module; directed sprint planning, code quality, release schedules, and developer tasks.\n• Designed core modules using object-oriented PHP, REST endpoints, and automated test coverage via PHPUnit for critical financial calculations.\n• From January 2021, led the Accounting module and handled release processes as Team Lead.',
  'https://wperp.com',
  2
),
(
  'weDevs — WP ERP (CRM / HRM / Accounting)',
  'Junior Software Engineer',
  'Full-time',
  'Dhaka, Bangladesh',
  '2020-06-01',
  '2020-12-31',
  false,
  'Career start on WP ERP — contributed to CRM, HRM and Accounting modules.',
  E'• Contributed to core CRM, HRM, and Accounting backend feature development and REST endpoint integrations.\n• Till December 2020 worked in CRM and HRM modules as a developer.\n• Earned rapid promotion to Team Lead within 7 months.',
  'https://wperp.com',
  3
);

-- ── education ─────────────────────────────────────────────────
insert into education (institution, degree, field, start_date, end_date, description, display_order) values
  ('East West University', 'Bachelor of Science - BS', 'Computer Science & Engineering', '2016-01-01', '2019-12-31', 'Medha Lalon Scholarship recipient. Dhaka, Bangladesh.', 0),
  ('Dhaka City College', 'Intermediate', 'Science', '2013-01-01', '2015-12-31', null, 1);

-- ── skill categories (mirrors migrations 026 + 039) ──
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
  ('wordpress', 'WordPress', 10),
  ('uncategorized', 'Other', 999);

-- ── skills (curated dataset, mirrors migration 025) ──
-- categories: languages, frontend, backend, wordpress, databases, architecture,
-- integration, performance, testing, devops, ai
insert into skills (name, category, is_featured, display_order) values
  ('WordPress', 'wordpress', true, 0),
  ('WooCommerce', 'wordpress', true, 1),
  ('Plugin Development', 'wordpress', false, 2),
  ('Plugin API', 'wordpress', false, 3),
  ('Gutenberg / Block Editor', 'wordpress', true, 4),
  ('Full Site Editing', 'wordpress', false, 5),
  ('Custom Themes', 'wordpress', false, 6),
  ('Hooks & Filters', 'wordpress', false, 7),
  ('Custom Post Types', 'wordpress', false, 8),
  ('Multisite', 'wordpress', false, 9),
  ('JavaScript (ES6+)', 'frontend', true, 10),
  ('TypeScript', 'frontend', true, 11),
  ('React.js', 'frontend', true, 12),
  ('Vue.js (Vue 2/3)', 'frontend', false, 13),
  ('Redux', 'frontend', false, 14),
  ('Pinia', 'frontend', false, 15),
  ('HTML5', 'frontend', false, 16),
  ('CSS3 / Sass', 'frontend', false, 17),
  ('Vite', 'frontend', false, 18),
  ('Responsive Interfaces', 'frontend', false, 19),
  ('PHP (OOP)', 'backend', true, 20),
  ('Laravel', 'backend', true, 21),
  ('Node.js', 'backend', true, 22),
  ('Business Logic', 'backend', false, 23),
  ('Backend Services', 'backend', false, 24),
  ('MySQL', 'databases', true, 25),
  ('PostgreSQL', 'databases', false, 26),
  ('SQLite', 'databases', false, 27),
  ('MongoDB', 'databases', false, 28),
  ('Database Design', 'databases', false, 29),
  ('Application Architecture', 'architecture', false, 30),
  ('API Architecture', 'architecture', false, 31),
  ('Modular Design', 'architecture', false, 32),
  ('Plugin Architecture', 'architecture', false, 33),
  ('Scalable Systems', 'architecture', false, 34),
  ('Third-Party Integrations', 'architecture', false, 35),
  ('Legacy Modernization', 'architecture', false, 36),
  ('REST API Design & Development', 'integration', true, 37),
  ('WordPress REST API', 'integration', false, 38),
  ('Third-Party APIs', 'integration', false, 39),
  ('Webhooks', 'integration', false, 40),
  ('Stripe', 'integration', false, 41),
  ('Stripe Connect', 'integration', false, 42),
  ('Stripe Express', 'integration', false, 43),
  ('PayPal', 'integration', false, 44),
  ('Payment Integrations', 'integration', false, 45),
  ('Query Optimization', 'performance', false, 46),
  ('Database Optimization', 'performance', false, 47),
  ('API Optimization', 'performance', false, 48),
  ('Application Performance', 'performance', false, 49),
  ('Large-Scale Data Processing', 'performance', false, 50),
  ('Caching & Object Caching', 'performance', false, 51),
  ('PHPUnit', 'testing', false, 52),
  ('Playwright E2E', 'testing', false, 53),
  ('Automated Testing', 'testing', false, 54),
  ('Code Review', 'testing', false, 55),
  ('Backward Compatibility', 'testing', false, 56),
  ('Git / GitHub', 'devops', false, 57),
  ('Docker', 'devops', false, 58),
  ('GitHub Actions (CI/CD)', 'devops', true, 59),
  ('CI/CD', 'devops', false, 60),
  ('Release Automation', 'devops', false, 61),
  ('Staging Automation', 'devops', false, 62),
  ('AI Application Development', 'ai', false, 63),
  ('AI Feature Integration', 'ai', false, 64),
  ('AI-Assisted Development', 'ai', false, 65),
  ('Claude Code', 'ai', false, 66),
  ('Cursor', 'ai', false, 67),
  ('MCP', 'ai', false, 68),
  ('English (Full Professional)', 'languages', false, 69),
  ('Hindi (Limited Working)', 'languages', false, 70),
  ('Bengali (Native)', 'languages', false, 71);

-- ── certifications / honors ───────────────────────────────────
insert into certifications (name, issuer, description, display_order) values
  ('Medha Lalon Scholarship', 'East West University', 'Merit scholarship awarded during B.Sc. in Computer Science & Engineering.', 0);

-- ── categories & tags (blog taxonomy starter) ─────────────────
insert into categories (name, slug, description) values
  ('WordPress', 'wordpress', 'WordPress plugin architecture, Gutenberg and ecosystem.'),
  ('WooCommerce', 'woocommerce', 'WooCommerce and marketplace engineering.'),
  ('Payments', 'payments', 'Stripe, PayPal and payment integrations.'),
  ('Engineering', 'engineering', 'Architecture, performance and tooling.');

insert into tags (name, slug) values
  ('Gutenberg', 'gutenberg'),
  ('FSE', 'fse'),
  ('Stripe', 'stripe'),
  ('React', 'react'),
  ('Vue', 'vue'),
  ('AI', 'ai'),
  ('Playwright', 'playwright');

-- ── sample posts (optional — shows draft/published flow; replace with real content) ──
insert into posts (title, slug, excerpt, content, status, published_at, seo_title, seo_description) values
  ('How I rebuild high-traffic WordPress sites with Gutenberg FSE', 'gutenberg-fse-rebuild', 'Lessons from rebuilding optinmonster.com on Full Site Editing — plugin architecture, backend contracts and performance.', E'# How I rebuild high-traffic WordPress sites with Gutenberg FSE\n\nRebuilding a marketing site on FSE is not just a theme task — it is a backend contract. Here is how we structured the supporting core plugin, block registration and REST contracts behind optinmonster.com.\n\n## Architecture', 'published', now() - interval '7 days', 'Gutenberg FSE Rebuild — Tanmay Kirtania', 'Rebuilding optinmonster.com on Gutenberg FSE: plugin architecture, REST APIs and performance lessons.'),
  ('Why marketplace payments are harder than they look', 'marketplace-payments-stripe-connect', 'Stripe Connect nuances from Dokan — Express, checkout flows and vendor payouts.', E'# Why marketplace payments are harder than they look\n\nDokan + Stripe Express taught us that marketplace payments are not a single checkout — they are reconciliation, retries and edge cases.\n\n## Checkout flows', 'draft', null, null, null);

-- link posts to categories/tags
insert into post_categories (post_id, category_id)
select p.id, c.id from posts p, categories c where p.slug = 'gutenberg-fse-rebuild' and c.slug in ('wordpress','engineering');
insert into post_categories (post_id, category_id)
select p.id, c.id from posts p, categories c where p.slug = 'marketplace-payments-stripe-connect' and c.slug in ('woocommerce','payments');

insert into post_tags (post_id, tag_id)
select p.id, t.id from posts p, tags t where p.slug = 'gutenberg-fse-rebuild' and t.slug in ('gutenberg','fse','react');
insert into post_tags (post_id, tag_id)
select p.id, t.id from posts p, tags t where p.slug = 'marketplace-payments-stripe-connect' and t.slug in ('stripe');

-- ── site_settings (singleton) ─────────────────────────────────
-- Prefilled with every customizable default so the admin dashboard
-- shows real values (not fallbacks) on a fresh database.
insert into site_settings (site_name, site_description, default_seo_title, default_seo_description, logo_url, header_brand_mode, header_title_font, cover_image_url, cover_image_storage_path, show_cover, hero_quotes, terminal_user, terminal_commands, show_terminal) values (
  'Tanmay Kirtania',
  'Software Engineer — WordPress, WooCommerce & Full-Stack (PHP / JavaScript). 6+ years building products for millions of users.',
  'Tanmay Kirtania — Software Engineer',
  'Full-stack engineer in the WordPress & WooCommerce ecosystem. OptinMonster, Dokan, WP ERP. PHP, Gutenberg, React, Vue, TypeScript.',
  '/logo.svg',
  'name',
  'signature',
  null,
  null,
  true,
  ARRAY[
    'I ship the fix, then write about what I got wrong first.',
    'Six years turning 3am pages into better architecture.'
  ],
  'tanmay@dev',
  '[
    {"cmd": "whoami", "out": "Tanmay Kirtania — Software Engineer — WordPress, WooCommerce & Full-Stack (PHP / JavaScript)"},
    {"cmd": "cat focus.txt", "out": "WordPress, WooCommerce, plugin architecture"},
    {"cmd": "uptime --career", "out": "6+ years, 1M+ sites served"},
    {"cmd": "git log --author=me -1", "out": "\"feat: ship to millions via OptinMonster\" — 2 days ago"}
  ]',
  true
);

-- ── navigation_items (data-driven header per prd/prd.md:256) ──
insert into navigation_items (label, href, item_type, display_order, is_visible, open_in_new_tab) values
  ('About', '#about', 'anchor', 0, true, false),
  ('Experience', '#experience', 'anchor', 1, true, false),
  ('Projects', '#projects', 'anchor', 2, true, false),
  ('Qualifications', '#education', 'anchor', 3, true, false),
  ('Skills', '#skills', 'anchor', 4, true, false),
  ('Services', '#services', 'anchor', 5, true, false),
  ('Blog', '#blog', 'anchor', 6, true, false),
  ('CV', '/cv', 'route', 7, true, false);

-- ── theme_settings (one Dark row per area, mirrors migration 027) ──
insert into theme_settings (area, bg_base, accent_about, accent_experience, accent_education, accent_services, accent_products, accent_blog, cta_green, bg, bg_raised, bg_card, border, text, text_dim, text_muted, text_faint) values
  ('frontend', '#121214', '#7d9c8a', '#e0a458', '#9b8ec4', '#6c8ee0', '#c97fd1', '#5fb8c9', '#3ecf76', '#121214', '#17171a', '#1b1b1e', '#232326', '#f4f2ec', '#e5e3dd', '#a9a7a0', '#9a9892'),
  ('admin', '#121214', '#7d9c8a', '#e0a458', '#9b8ec4', '#6c8ee0', '#c97fd1', '#5fb8c9', '#3ecf76', '#121214', '#17171a', '#1b1b1e', '#232326', '#f4f2ec', '#e5e3dd', '#a9a7a0', '#9a9892');

-- ── cv_settings (singleton, PDF via Supabase Storage documents bucket) ──
insert into cv_settings (title, subtitle, seo_title, seo_description, is_indexable, pdf_storage_path, pdf_url) values (
  'Tanmay Kirtania — CV',
  'Software Engineer — WordPress, WooCommerce & Full-Stack',
  'CV — Tanmay Kirtania',
  'CV for Tanmay Kirtania — 6+ years WordPress & WooCommerce. OptinMonster (Awesome Motive), Dokan, WP ERP. Download PDF.',
  true,
  null,
  null
);

-- Note on CV PDF storage (prd/prd.md:508, AGENTS.md:513):
-- 1. Upload PDF to Supabase Storage bucket "documents" at path "cv/cv.pdf" (or cv/<id>.pdf) via /admin/cv.
-- 2. Update cv_settings.pdf_storage_path and pdf_url — no PDF is committed to git.
-- 3. Place a local copy at docs/cv/Tanmay_Kirtania_Resume_Automattic_v4.pdf if you need one for development; gitignore already covers secrets but not PDFs — add docs/cv/*.pdf to .gitignore if desired.

# Ultimate Implementation Plan — Software Engineer Portfolio & Blog Platform

**Source PRD:** `prd/prd.md` v1.1 (1656 lines)  
**Technical Plan:** `prd/technical_implementation_plan.md` v1 (~2067 lines)  
**Concept Mockup:** `prd/design_concept.html` (768 lines, 5 switchable pages)  
**Current codebase:** Next.js 16.3.5 + React 19.2.8 + Tailwind 4 + Supabase local running (`http://127.0.0.1:54321`, Studio `54323`) — `supabase/migrations/001→005` applied + `supabase/seed.sql` (Tanmay CV) + `src/types/database.ts` generated — `npm run dev` on `http://localhost:3000` ✅  
**Generated:** 2026-09-14 · **Last update:** 2026-09-14 — progress marked  
**Status:** In progress — M2 complete, M0/M1 partial, M3→M10 pending

> One sentence: database-driven dark portfolio with a secure server-side admin CMS. Public pages are Server Components + ISR; admin mutations are Server Actions behind `requireAdmin()` and RLS.

**Progress legend:** ✅ Done · 🟡 Partial / in progress · ⬜ Todo

**Milestone summary:** M0 🟡 (3/5) · M1 🟡 (0.5/7) · **M2 ✅ (5/5)** · M3 ⬜ · M4 ⬜ · M5 ⬜ · M6 ⬜ · M7 ⬜ · M8 ⬜ · M9 ⬜ · M10 ⬜

---

## 1. What We Are Building (Synthesized)

| Layer           | Intent                                                                                                                                                                                                                                                                        |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Public site** | Single-page home (hero, about, experience, services, products, blog slider, CTA) + dedicated crawlable routes: `/about`, `/experience`, `/education`, `/skills`, `/projects`, `/projects/[slug]`, `/services`, `/products/[slug]`, `/blog`, `/blog/[slug]`, `/contact`, `/cv` |
| **Blog engine** | Markdown/MDX stored in `posts.content`, rendered via `react-markdown` + `remark-gfm` + `rehype-sanitize` (`prd/technical_implementation_plan.md:262`), draft→publish→unpublish→archive, `published_at`, categories/tags, related posts, reading progress, pagination          |
| **Admin CMS**   | `/admin` shell (sidebar + topbar + stat cards) from `design_concept.html:554`. CRUD for every content type + media + navigation/theme/CV/site settings                                                                                                                        |
| **Platform**    | Single Next.js App Router app → Supabase (Postgres + Auth + Storage) → Vercel → Hostinger custom domain → GitHub auto-deploy                                                                                                                                                  |

### 1.1 Design System (from `design_concept.html:9`)

```
--bg:#121214  --bg-raised:#17171a  --bg-card:#1b1e1e  --border:#232326
--text:#f4f2ec  --text-dim:#e5e3dd  --text-muted:#a9a7a0  --text-faint:#6f6d68
--green:#3ecf76 (CTAs only, validated/locked)  --green-ink:#0d1a12
--about:#7d9c8a  --experience:#e0a458  --services:#6c8ee0  --products:#c97fd1  --blog:#5fb8c9
```

Fonts: `Fraunces` (headings) + `Inter` (body) + `JetBrains Mono` (meta/terminal).  
Motion: terminal typing (`design_concept.html:704`), quote rotator (`design_concept.html:748`), scroll-reveal (`[data-reveal]`), all gated by `prefers-reduced-motion` (`design_concept.html:85`).  
Do not generate dynamic Tailwind classes from DB colors — use CSS variables (`AGENTS.md:422`).

### 1.2 Core Principle

```
Admin Panel → PostgreSQL → Next.js Server Components → Public HTML
```

No hardcoded portfolio content in components. Navigation, theme, copy, and CV PDF are all DB-driven.

---

## 2. Repository Target Structure

From `prd/technical_implementation_plan.md:108` and `AGENTS.md:48`:

```
portfolio/
├── .github/workflows/ci.yml
├── public/
├── src/
│   ├── app/
│   │   ├── (public)/         # page.tsx (home), about/, experience/, education/, skills/, projects/[slug]/, blog/, blog/[slug]/, services/, products/[slug]/, cv/, contact/, sitemap.ts, robots.ts
│   │   ├── admin/            # layout.tsx (shell), page.tsx (dashboard), login/, profile/, experience/, education/, skills/, projects/, services/, products/, posts/, categories/, tags/, certifications/, navigation/, theme/, cv/, messages/, settings/
│   │   ├── auth/callback/
│   │   ├── error.tsx, not-found.tsx, loading.tsx, layout.tsx, globals.css
│   │   └── middleware.ts
│   ├── components/
│   │   ├── ui/               # Button, Input, Textarea, Select, Badge, Card, Dialog, Toast, Skeleton, DataTable, StatusBadge
│   │   ├── layout/           # Header, Footer, Section, Container
│   │   ├── public/           # Hero, Timeline, ServiceCard, ProductCard, PostCard, Slider, ReadingProgress, RelatedPosts, GitHubWidget, CommandPalette
│   │   └── admin/            # Sidebar, Topbar, StatCard, ImageUploader, MarkdownEditor, ConfirmDialog, Pagination, SearchInput
│   ├── features/             # one folder per domain: queries.ts, mutations.ts, schemas.ts, types.ts
│   │   └── {profile,experience,education,skills,projects,services,products,posts,categories,tags,certifications,messages,navigation,theme,cv,settings}/
│   ├── lib/
│   │   ├── supabase/{client.ts,server.ts,middleware.ts}
│   │   ├── auth/{get-current-user.ts,require-auth.ts,require-admin.ts}
│   │   ├── validation/       # zod schemas
│   │   ├── seo/{metadata.ts,structured-data.ts}
│   │   ├── storage/
│   │   └── utils/{slug.ts,reading-time.ts,cn.ts,colors.ts}
│   ├── types/{database.ts,content.ts}
│   └── middleware.ts
├── supabase/
│   ├── migrations/           # 001_schema.sql ... 005_grants.sql
│   ├── seed.sql
│   └── config.toml
├── prd/                      # this folder (source of truth)
├── docs/LOCAL_SETUP.md
├── .env.example
├── next.config.ts
└── README.md
```

**Rule:** page components orchestrate data fetching + rendering only; domain logic lives in `features/` and `lib/` (`prd/technical_implementation_plan.md:222`).

---

## 3. Database — Refined Schema (17 entities)

All PKs `uuid default gen_random_uuid()`, timestamps `timestamptz default now()` + `updated_at` trigger (`prd/technical_implementation_plan.md:302`).

| Table              | Key fields                                                                                                                                                                 | Constraints                                                |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `profiles`         | singleton: name, headline, bio, short_bio, email, phone, location, image/resume/github/linkedin/twitter/website_url                                                        | app-enforced single row                                    |
| `experiences`      | company, position, employment_type, location, start_date, end_date, is_current, summary, description, company_url, logo_url, display_order                                 | `start_date <= end_date`, `is_current => end_date IS NULL` |
| `education`        | institution, degree, field, start_date, end_date, description, url, logo                                                                                                   | —                                                          |
| `skills`           | name, category (enum: languages/frontend/backend/frameworks/databases/devops/ai/tools/other), icon, years_experience, is_featured, display_order                           | —                                                          |
| `projects`         | title, slug `unique`, short_description, description, image_url, github/live_url, status, start/end_date, is_featured, display_order                                       | slug unique index                                          |
| `services`         | title, slug `unique`, description, image_url, cta_label/url, display_order, is_featured, is_visible                                                                        | slug unique                                                |
| `products`         | same + `status check (beta,live,sunset)`                                                                                                                                   | slug unique, status check                                  |
| `posts`            | title, slug `unique`, excerpt, content (markdown), featured_image_url, status `draft/published/archived`, published_at, seo_title/description, og_image_url, canonical_url | slug unique, status check                                  |
| `categories`       | name, slug `unique`, description                                                                                                                                           | —                                                          |
| `tags`             | name, slug `unique`                                                                                                                                                        | —                                                          |
| `post_categories`  | (post_id, category_id) PK, FK cascade                                                                                                                                      | composite PK                                               |
| `post_tags`        | (post_id, tag_id) PK, FK cascade                                                                                                                                           | composite PK                                               |
| `certifications`   | name, issuer, issue/expiry_date, credential_url/id, description, display_order                                                                                             | —                                                          |
| `contact_messages` | name, email, subject, message, status `new/read/replied/archived`, created_at                                                                                              | —                                                          |
| `site_settings`    | singleton: site_name/description, default SEO title/description/og image, favicon_url                                                                                      | —                                                          |
| `navigation_items` | label, href, item_type `route/anchor/external`, display_order, is_visible, open_in_new_tab                                                                                 | —                                                          |
| `theme_settings`   | singleton: bg_base, accent_about/experience/services/products/blog, cta_green (green-range validated)                                                                      | CSS vars mapping                                           |
| `cv_settings`      | singleton: title, subtitle, pdf_storage_path/url, seo_title/description, is_indexable                                                                                      | —                                                          |

**Indexes** (`prd/technical_implementation_plan.md:682`): `posts(slug,status,published_at)`, `projects(slug,is_featured,display_order)`, `services/products` equivalents, `experiences(display_order,start_date)`, `skills(category,display_order)`, `categories/tags(slug)`, `contact_messages(status,created_at)`, `navigation_items(display_order,is_visible)`.

**Storage buckets** (`prd/technical_implementation_plan.md:65`): `avatars`, `project-images`, `blog-images`, `company-logos`, `documents` (CV PDF). Paths: `blog/{post-id}/featured.webp`, `projects/{project-id}/cover.webp`, `profile/avatar.webp`.

---

## 4. Security Model

- **RLS on every table** (`prd/prd.md:908`). Public `SELECT` only for published/visible rows; no public INSERT/UPDATE/DELETE on portfolio tables.
- **Contact form:** anon never writes directly — Server Action validates (Zod) → rate-limit/spam check → privileged insert via service-role client (`prd/technical_implementation_plan.md:778`).
- **Admin:** `middleware.ts` redirects unauthenticated `/admin/*` → `/admin/login`, but every Server Action also calls `requireAdmin()` (`src/lib/auth/require-admin.ts:1`) — see `prd/technical_implementation_plan.md:858`.
- **Service-role key** never leaves server (`NEXT_PUBLIC_` prefix forbidden). Single admin initially; `requireAdmin()` abstracts role check so `editor` can be added later without rewrite.
- **Pre-launch checklist:** RLS, service key, auth, input validation, file-type/size checks, rate limits, secret hygiene, draft isolation, backup (`prd/prd.md:1397`).

---

## 5. Milestones, Tasks & Subtasks (Executable Backlog)

> Effort: S ≤2h, M ≤1d, L 1–3d, XL 3–5d. Priorities per `prd/prd.md:1592` (Security > Correctness > Maintainability …).

### M0 — Accounts & Infrastructure [Sprint 1 — Days 1–2] `priority: P0` — 🟡 3/5 done

**Exit:** `https://<vercel-url>.vercel.app` serves the Next.js shell via GitHub push.

| #    | ✅  | Task                                                 | Subtasks                                                                                                                                                                         | AC                                            | Effort |
| ---- | --- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------ |
| M0.1 | 🟡  | GitHub repo + branch protection                      | init repo, `main` protected, conventional commits, CODEOWNERS                                                                                                                    | PRs require CI pass                           | S      |
| M0.2 | ✅  | Next.js bootstrap (already at `src/app/page.tsx:1`)  | keep `next@16.3.5`, TS strict, Tailwind 4, ESLint (`eslint.config.mjs:1`), Prettier 2-space (`AGENTS.md:140`) — `npm run build` passes ✅                                        | `npm run build` passes                        | S      |
| M0.3 | ⬜  | Vercel project                                       | connect GitHub, env placeholder, preview deploys                                                                                                                                 | push → preview URL                            | S      |
| M0.4 | ✅  | Supabase project (cloud) + Hostinger domain purchase | **Local: `supabase start` running at `http://127.0.0.1:54321` (Studio `54323`) — `supabase/config.toml:1` created 2026-09-14; cloud project + domain still pending**             | dashboard reachable                           | S      |
| M0.5 | ✅  | `.env.example` + `.env.local` gitignore              | `.env.example:1` + `.env.local:1` (`NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321`, `sb_publishable_…`, `sb_secret_…`, `GITHUB_USERNAME=tanmayjay`) — `.gitignore:33` verified | `.env.local` not committed (`/.gitignore:33`) | S      |

---

### M1 — Foundation & Design System [Sprint 1 — Days 2–5] — 🟡 0.5/7

**Exit:** Layout, tokens, keyboard, and motion baseline ready for feature work.

| #    | ✅  | Task                                               | Subtasks                                                                                                                                                                                | AC                                                              | Effort |
| ---- | --- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------ |
| M1.1 | 🟡  | Supabase SSR clients                               | `@supabase/ssr` + `@supabase/supabase-js` installed ✅; `src/lib/supabase/{client,server,middleware}.ts` + `src/middleware.ts` still todo                                               | authed fetch works server-side                                  | M      |
| M1.2 | ⬜  | Design tokens → CSS vars                           | Replace `src/app/globals.css:1` with `:root` tokens from §1.1; map DB `theme_settings` → `style` vars at runtime; lock `cta_green` to green hue validator (`src/lib/utils/colors.ts:1`) | No dynamic Tailwind classes; `prefers-reduced-motion` respected | M      |
| M1.3 | ⬜  | Typography / spacing / radii / shadows / container | Establish scale per `prd/technical_implementation_plan.md:1312`; install `Fraunces + Inter + JetBrains Mono` via `next/font`                                                            | Lighthouse no CLS                                               | M      |
| M1.4 | ⬜  | Global layout + nav                                | DB-driven header (`navigation_items`), footer, `Container`, `Section` with accent border; CV item → `/cv`, anchors for home sections (`#about` etc. per `prd/prd.md:256`)               | nav reorders without deploy                                     | M      |
| M1.5 | ⬜  | Shared UI primitives                               | `Button`, `Input`, `Textarea`, `Select`, `Badge`, `Card`, `Dialog`, `Toast`, `Skeleton`, `DataTable`, `Pagination`, `EmptyState`, `ConfirmDialog`                                       | Story-like visual QA                                            | M      |
| M1.6 | ⬜  | Error handling shell                               | `error.tsx`, `not-found.tsx`, `loading.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts` stubs                                                                                            | 404/500 render correctly                                        | S      |
| M1.7 | ⬜  | CI                                                 | `.github/workflows/ci.yml`: `lint`, `typecheck`, `test`, `build` (`prd/technical_implementation_plan.md:1545`)                                                                          | PR blocked on fail                                              | S      |

---

### M2 — Database & Seeding — ✅ 5/5 done (2026-09-14)

**Exit:** Fresh clone can `supabase migration up` + seed and have typed clients. **Verified: `supabase db reset` idempotent, `npm run build` passes, RLS grants fixed.**

| #    | ✅  | Task            | Subtasks                                                                                                                                                                                                                                                                                                                      | AC                                           | Effort |
| ---- | --- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------ |
| M2.1 | ✅  | Migrations      | `supabase/migrations/001_initial_schema.sql:1` (tables + UUID + timestamps), `002_rls_policies.sql:1`, `003_storage.sql:1`, `004_indexes.sql:1`, **`005_grants.sql:1`** (anon/authenticated grants fix) + `updated_at` triggers — applied via `supabase start` ✅                                                             | `supabase db reset` idempotent               | L      |
| M2.2 | ✅  | RLS policies    | Public SELECT for published/visible; anon INSERT only via service-role for `contact_messages`; admin CRUD via `auth.role()='authenticated'` — verified: anon sees 1 published post, service sees 2                                                                                                                            | `EXPLAIN` shows RLS, draft not readable anon | M      |
| M2.3 | ✅  | Storage buckets | 5 buckets (`avatars`, `project-images`, `blog-images`, `company-logos`, `documents`) created private-by-default via `003_storage.sql:1` + `storage.objects` policies                                                                                                                                                          | upload fails client-direct                   | S      |
| M2.4 | ✅  | Seed data       | `supabase/seed.sql:1` (226 lines) seeded from `docs/cv/Profile.md:1` + `docs/cv/Tanmay_Kirtania_Resume_Automattic_v4.md:1`: profiles 1, experiences 4, education 2, skills 42, certifications 1, categories 4, tags 7, posts 2 (1 draft/1 published), nav 6, theme/cv/site settings 1 each — counts verified via JS client ✅ | `select count(*)` matches PRD sample         | M      |
| M2.5 | ✅  | Typed clients   | `supabase gen types typescript --local > src/types/database.ts:1` (889 lines) — `npx tsc --noEmit` zero errors ✅                                                                                                                                                                                                             | `tsc --noEmit` zero errors                   | S      |

---

### M3 — Auth & Authorization — ⬜ Todo

**Exit:** `/admin/*` inaccessible without valid session; every admin mutation calls `requireAdmin()`.

| #    | ✅  | Task                         | Subtasks                                                                                                                | AC                                          | Effort |
| ---- | --- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | ------ |
| M3.1 | ⬜  | Supabase Auth email/password | disable public sign-up, create admin user via dashboard/CLI                                                             | only admin exists                           | S      |
| M3.2 | ⬜  | Login / logout / reset       | `/admin/login` (form + Zod + server action), logout action, `auth/callback/route.ts`, password reset via Supabase email | session cookie httpOnly, secure             | M      |
| M3.3 | ⬜  | Route protection             | `middleware.ts` gate + server `requireAuth()` in `admin/layout.tsx`                                                     | direct URL to `/admin/posts` redirects anon | S      |
| M3.4 | ⬜  | Authorization abstraction    | `src/lib/auth/{get-current-user,require-auth,require-admin}.ts` (`prd/technical_implementation_plan.md:858`)            | unit test: non-admin rejected               | S      |
| M3.5 | ⬜  | Rate limiting                | login brute-force throttle (e.g. 5/min/IP)                                                                              | 429 on abuse                                | S      |

---

### M4 — Public Portfolio (Server Components, ISR) — ⬜ Todo

**Exit:** Entire portfolio renders from DB without hardcoding; ISR revalidates on mutation.

| #    | ✅  | Task               | Subtasks                                                                                                                                                                                                     | AC                                                  | Effort |
| ---- | --- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- | ------ |
| M4.1 | ⬜  | Home hero          | Terminal typing (`whoami` → …) from `design_concept.html:704`, portrait placeholder, role/headline from `profiles`, dual CTAs (green primary `View my work`, ghost `Read blog`), socials with `lucide-react` | motion respects reduced-motion; Lighthouse 90+ perf | M      |
| M4.2 | ⬜  | About              | Biography, focus, skill tags from `skills` (featured) + profile `bio`                                                                                                                                        | DB edit reflected w/o deploy                        | S      |
| M4.3 | ⬜  | Experience         | Timeline (`design_concept.html:102`) sorted `display_order`/`start_date DESC`, current badge, company logo via `next/image`                                                                                  | 3 seeded entries render                             | S      |
| M4.4 | ⬜  | Education & Skills | Education cards; skills grouped by `category` enum (`prd/prd.md:309`)                                                                                                                                        | filter by category                                  | S      |
| M4.5 | ⬜  | Projects           | Grid + `/projects/[slug]` detail (`generateMetadata`, `notFound()`), GitHub/live URLs, status badge, `is_featured` filter                                                                                    | slug unique, 404 for unknown                        | M      |
| M4.6 | ⬜  | Services (cards)   | `card-grid-3` (`design_concept.html:115`), accent top border `--accent-services`                                                                                                                             | optional detail modal only if SEO not needed        | S      |
| M4.7 | ⬜  | Products           | `card-grid-2` with status `LIVE/BETA/SUNSET` (`design_concept.html:121`), lightweight `/products/[slug]`                                                                                                     | status color via CSS var                            | S      |
| M4.8 | ⬜  | Contact (public)   | Form on `/contact` → Server Action → `contact_messages` (see M8)                                                                                                                                             | validated end-to-end                                | M      |
| M4.9 | ⬜  | Data layer         | `src/features/{profile,experience,education,skills,projects,services,products}/queries.ts` + `revalidateTag` strategy (`prd/technical_implementation_plan.md:997`)                                           | no N+1, `next/image` optimized                      | M      |

---

### M5 — Admin Portfolio CMS (CRUD + validation) — ⬜ Todo

**Exit:** Every content type manageable without code.

| #     | ✅  | Task                            | Subtasks                                                                                                                                                                                        | AC                                   | Effort |
| ----- | --- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------ |
| M5.1  | ⬜  | Admin shell                     | `admin/layout.tsx` persistent sidebar (`design_concept.html:555`: Overview / Portfolio content / Blog / Site groups), `Topbar`, `StatCard`, `env` badge                                         | matches concept HTML                 | M      |
| M5.2  | ⬜  | Dashboard                       | Stats: total projects, published/draft posts, experiences, new messages, recently updated table + quick actions (`prd/prd.md:562`)                                                              | numbers from live DB                 | S      |
| M5.3  | ⬜  | Generic CRUD pattern            | For each domain: List (DataTable + search/filter), Create, Edit, Delete (ConfirmDialog), Zod client+server validation, loading/empty/error states (`prd/technical_implementation_plan.md:1144`) | reusable components, not copy-pasted | L      |
| M5.4  | ⬜  | Profile / Site settings         | Singleton forms for `profiles`, `site_settings`                                                                                                                                                 | single-row guard                     | S      |
| M5.5  | ⬜  | Experience / Education / Skills | Employment-type select, `is_current` logic, category enum, `display_order` drag or numeric                                                                                                      | reorder persists                     | M      |
| M5.6  | ⬜  | Projects / Services / Products  | Slug auto-generation + manual edit, status, featured/visible toggles, CTA fields, `revalidatePath` on save                                                                                      | slug collision error surfaced        | M      |
| M5.7  | ⬜  | Certifications                  | Issuer, dates, credential URL/ID                                                                                                                                                                | —                                    | S      |
| M5.8  | ⬜  | Navigation manager              | `label`, `href`, `item_type`, order (drag handle `⠿`), `is_visible` toggle, `open_in_new_tab` (`design_concept.html:654`)                                                                       | header updates live                  | M      |
| M5.9  | ⬜  | Theme manager                   | Section accent pickers + CTA green locked to green range (`design_concept.html:644`)                                                                                                            | invalid green rejected server-side   | S      |
| M5.10 | ⬜  | CV settings                     | `title/subtitle/seo/is_indexable/pdf_storage_path` + upload (see M7)                                                                                                                            | `/cv` respects `is_indexable`        | S      |

---

### M6 — Blog Engine (the deepest milestone) — ⬜ Todo

**Exit:** Full Markdown draft→preview→publish→unpublish→archive workflow; public blog ISR + RSS + structured data.

| #    | ✅  | Task                     | Subtasks                                                                                                                                                                                                    | AC                                   | Effort |
| ---- | --- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------ |
| M6.1 | ⬜  | Taxonomies               | `categories` + `tags` CRUD, slug unique, `post_categories`/`post_tags` joins                                                                                                                                | admin can tag a post                 | S      |
| M6.2 | ⬜  | Markdown editor          | `MarkdownEditor` (textarea + preview tabs initially; no heavy editor), `content` stored as markdown, `react-markdown` + `remark-gfm` + `rehype-sanitize` render                                             | XSS sanitized, no raw HTML injection | M      |
| M6.3 | ⬜  | Post CRUD + lifecycle    | `status` enum, `published_at` set on publish only, unpublish ≠ delete, archive, delete with confirm, slug auto-gen, reading-time calc (`~200 wpm`, `src/lib/utils/reading-time.ts:1`)                       | state machine tested                 | M      |
| M6.4 | ⬜  | Preview                  | `/admin/posts/[id]/preview` (protected, never public) renders draft identically to public page but `noindex`                                                                                                | anon cannot guess URL                | S      |
| M6.5 | ⬜  | Public listing           | `/blog` with category filter pills (`design_concept.html:154`), pagination (or load-more), `latest-post slider` via `embla-carousel-react` on home (`prd/prd.md:427`) — server fetches, client carousel     | only `published` shown               | M      |
| M6.6 | ⬜  | Public post page         | `/blog/[slug]`: breadcrumb, hero image, `generateMetadata` (seo_title/description, og, canonical), reading progress bar, `rehype-sanitize`, author card                                                     | Lighthouse SEO 95+                   | M      |
| M6.7 | ⬜  | Related posts            | By shared categories/tags (`limit 3`) (`design_concept.html:492`)                                                                                                                                           | excludes self                        | S      |
| M6.8 | ⬜  | SEO + structured data    | `Person` site-wide, `BlogPosting` + `BreadcrumbList` JSON-LD (`src/lib/seo/structured-data.ts:1`), `sitemap.ts` (static + published posts/projects), `robots.ts`, RSS at `/blog/rss.xml` (`prd/prd.md:428`) | validator passes, drafts excluded    | M      |
| M6.9 | ⬜  | Search/filter (v1 light) | Category filter + optional text search (Postgres `ilike` or `tsvector` later) — keep simple                                                                                                                 | —                                    | S      |

---

### M7 — Media & Storage — ⬜ Todo

**Exit:** Admin uploads without leaving the dashboard; no orphaned files.

| #    | ✅  | Task                 | Subtasks                                                                                                                                                         | AC                          | Effort |
| ---- | --- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | ------ |
| M7.1 | ⬜  | Image pipeline       | Client type/size check → `requireAdmin()` → upload to Supabase Storage → store `storage_path` in DB → preview with `next/image`                                  | wrong MIME rejected         | M      |
| M7.2 | ⬜  | Buckets wired        | `avatars`, `project-images`, `blog-images`, `company-logos`, `documents`; signed vs public URL strategy per bucket — _bucket creation done in M2.3_, wiring todo | CV PDF private → signed URL | S      |
| M7.3 | ⬜  | Replacement/deletion | Overwrite old file on update, delete on record delete, garbage-collect orphans                                                                                   | no orphan leaks             | S      |
| M7.4 | ⬜  | Optimization         | `next/image` responsive sizes, lazy-load below fold, AVIF/WebP priority                                                                                          | no >500 KB hero shipped     | S      |

---

### M8 — Contact & Messages — ⬜ Todo

**Exit:** Public submission stored securely; admin inbox triages.

| #    | ✅  | Task        | Subtasks                                                                                                                                  | AC              | Effort |
| ---- | --- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ------ |
| M8.1 | ⬜  | Public form | Fields `name/email/subject/message` (`prd/prd.md:1098`), Zod + honeypot, Server Action, rate-limit (e.g. 3/hour/IP), success/error toasts | spam throttled  | M      |
| M8.2 | ⬜  | Admin inbox | `/admin/messages` table, status `new/read/replied/archived`, quick status change, detail view                                             | status filter   | S      |
| M8.3 | ⬜  | Future hook | Email notification placeholder (no blocking)                                                                                              | noted in README | S      |

---

### M9 — Global Features (SEO / A11y / Perf / Integrations) — ⬜ Todo

| #    | ✅  | Task            | Subtasks                                                                                                                                                                                                        | AC                                 | Effort |
| ---- | --- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ------ |
| M9.1 | ⬜  | CV page         | `/cv` server-rendered, recruiter-friendly (`design_concept.html:503`), Download PDF (Storage) + Print, `is_indexable` → `noindex` toggle, `generateMetadata`                                                    | crawlable, printable               | M      |
| M9.2 | ⬜  | GitHub widget   | Fetch `https://api.github.com/users/{GITHUB_USERNAME}` (or repos) server-side, `revalidate 3600`, timeout + fallback so homepage never blocks (`AGENTS.md:533`)                                                 | graceful on 403/500                | S      |
| M9.3 | ⬜  | Command palette | `Cmd+K` / `Ctrl+K` (`src/components/public/command-palette.tsx:1`) via `cmdk` or hand-rolled: navigates to sections, posts, projects, services, products, CV; focus trap, aria, works without JS for normal nav | palette does not replace links     | M      |
| M9.4 | ⬜  | SEO pass        | `generateMetadata` on every public route, canonical, OG/Twitter, semantic headings, alt text                                                                                                                    | `npm run build` emits correct meta | M      |
| M9.5 | ⬜  | A11y pass       | Keyboard nav, focus rings, contrast (dark tokens), ARIA only where native insufficient, `prefers-reduced-motion`                                                                                                | axe + manual tab test              | M      |
| M9.6 | ⬜  | Perf pass       | Server Components by default, `next/image`, ISR (`revalidate`), pagination, no N+1 — target Lighthouse 90/95/90/95 (`prd/prd.md:1033`)                                                                          | Vercel Analytics optional          | M      |

---

### M10 — Production Hardening, Deployment & Domain — ⬜ Todo

**Exit:** `https://yourdomain.com` HTTPS, preview deploys, security/performance sign-off.

| #     | ✅  | Task                  | Subtasks                                                                                                                           | AC                                                                                       | Effort |
| ----- | --- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------ |
| M10.1 | ⬜  | Security review       | Run `prd/prd.md:1397` + `prd/technical_implementation_plan.md:1746` checklists; `npm audit`, RLS assertion tests, service-key grep | checklist all ☑                                                                          | M      |
| M10.2 | ⬜  | E2E suite             | Playwright: login, CRUD project/experience/post, publish→view public, unpublish→hidden, contact→inbox, 404                         | CI green                                                                                 | M      |
| M10.3 | ⬜  | Unit/integration      | Slug, reading-time, zod schemas, permission helpers, RLS behavior                                                                  | coverage on utils                                                                        | S      |
| M10.4 | ⬜  | Backup/recovery       | Supabase PITR/backup review, seed restore drill                                                                                    | documented                                                                               | S      |
| M10.5 | ⬜  | Vercel production env | Set `NEXT_PUBLIC_*` + `SUPABASE_SERVICE_ROLE_KEY` in Vercel; confirm anon vs service usage                                         | no secret in client bundle                                                               | S      |
| M10.6 | ⬜  | Custom domain         | Hostinger DNS → Vercel custom domain, `www` ↔ apex canonical redirect, HTTPS auto                                                  | `https://example.com` + `https://www.example.com` both resolve                           | S      |
| M10.7 | ⬜  | Go-live               | Final Lighthouse, structured-data validator, RSS validator, theme-token validator, mobile QA                                       | definition of done (`prd/prd.md:1574` + `prd/technical_implementation_plan.md:1856`) met | S      |

---

## 6. Implementation Sequence & Sprint Suggestion

Do not implement every PRD requirement in sprint 1 (`prd/technical_implementation_plan.md:1793`).

```
Sprint 1 (M0+M1):  shell live → foundation/tokens/layout/CI         — M0 🟡, M1 🟡
Sprint 2 (M2):     DB migrations + RLS + seed + typed clients        — ✅ DONE
Sprint 3 (M3):     auth → protected admin shell + requireAdmin()
Sprint 4 (M4+M5):  public portfolio + admin portfolio CMS
Sprint 5 (M6+M7):  blog engine + media
Sprint 6 (M8+M9+M10): contact → SEO/a11y/perf → palette/GitHub/CV → hardening → domain
```

Each sprint ends with a Vercel preview + `npm run lint && npm run typecheck && npm run build`.

---

## 7. Risks & Mitigations

| Risk                              | Mitigation                                                                             |
| --------------------------------- | -------------------------------------------------------------------------------------- |
| RLS misconfiguration leaks drafts | Anon tests for draft exclusion; never expose service key client-side                   |
| Storage orphans / large images    | Store `storage_path` only, delete on replace, validate size/MIME, `next/image` sizing  |
| CMS colors break Tailwind         | CSS variables only (`AGENTS.md:422`)                                                   |
| Blog XSS via markdown             | `rehype-sanitize` + never `dangerouslySetInnerHTML` without sanitizer                  |
| GitHub rate-limit blocks home     | Server fetch with `revalidate`, timeout, fallback UI                                   |
| Over-engineering MVP              | Adhere to priority order `prd/prd.md:1592`; defer newsletter/comments/scheduling to V2 |

---

## 8. GitHub Project Setup (recommended)

**Labels:** `area:public`, `area:admin`, `area:db`, `area:seo`, `area:security`, `priority:P0–P3`, `effort:S/M/L/XL`  
**Milestones:** M0–M10 above (one GitHub Milestone each)  
**Board columns:** `Backlog → Ready → In Progress → In Review → Done`  
**Issue template per task:** title = `M{0-10}.{n} — {task}`, body = subtasks checklist + AC + effort + dependency + PRD reference (`prd/...:line`)

Example issue:

```md
Title: M6.3 — Post CRUD + lifecycle
Milestone: M6 — Blog Engine
Labels: area:admin, area:db, priority:P0, effort:M

## Subtasks

- [ ] status enum draft/published/archived (+ check constraint)
- [ ] published_at set only on publish
- [ ] slug auto-gen + collision handling
- [ ] reading-time util
- [ ] revalidatePath on publish/unpublish

## Acceptance

- draft never appears on /blog
- unpublish keeps row but hides publicly

## References

- prd/prd.md:483
- prd/technical_implementation_plan.md:678
- design_concept.html:623
```

---

## 9. Definition of Done (consolidated)

A milestone is done when (`prd/prd.md:1574` + `prd/technical_implementation_plan.md:1856`):

1. Feature works locally + on Vercel preview.
2. `tsc --noEmit` and `eslint` pass.
3. RLS + `requireAdmin()` + server-side validation enforced.
4. Drafts/private content not publicly reachable; public pages ISR-cached.
5. Loading / empty / error / success states handled; mobile + desktop QA.
6. SEO (`generateMetadata`, OG, canonical, sitemap/robots/RSS, JSON-LD `Person`/`BlogPosting`/`BreadcrumbList`) valid where applicable.
7. `next/image` + no N+1; Lighthouse targets approached (90/95/90/95).
8. No secrets committed; build passes; migrations committed; storage outside PG.

---

## 10. Immediate Next Actions — updated 2026-09-14

1. ~~Create `.env.example` + fill `docs/LOCAL_SETUP.md`~~ ✅ Done — `docs/LOCAL_SETUP.md:1`, `.env.example:1`, `.env.local:1` running on `http://127.0.0.1:54321`
2. ~~Land M2 migrations before any feature branches diverge~~ ✅ Done — `supabase/migrations/001→005` + `supabase/seed.sql:1` (Tanmay CV) + `src/types/database.ts:1` — next dev on `http://localhost:3000`
3. **Next:** M1.1 finish `src/lib/supabase/{client,server,middleware}.ts` + `src/middleware.ts`, then M1.2 tokens → `src/app/globals.css:1`, M1.4 layout/nav from `navigation_items` — then M3 auth (`/admin/login`, `requireAdmin()`)
4. Open GitHub Milestones M0–M10 and seed issues from §5 (use `✅` column to filter done)

---

_This plan is the single source for execution. PRD and technical plan remain reference; if they conflict, PRD intent wins and this document records the resolution._

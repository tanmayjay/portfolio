# Portfolio & Blog Platform

> Personal software-engineer portfolio and blog — database-driven, server-rendered, with a private admin CMS. Built as a **single Next.js app** on **Supabase + Vercel**.

**Live:** `https://yourdomain.com` (Vercel) · **Domain registrar:** Hostinger · **Source of truth:** GitHub → Vercel auto-deploy  
**Spec:** [`prd/prd.md`](prd/prd.md) v1.1 · **Technical plan:** [`prd/technical_implementation_plan.md`](prd/technical_implementation_plan.md) · **Concept mockup:** [`prd/design_concept.html`](prd/design_concept.html) · **Executable backlog:** [`prd/ULTIMATE_IMPLEMENTATION_PLAN.md`](prd/ULTIMATE_IMPLEMENTATION_PLAN.md) · **Local setup:** [`docs/LOCAL_SETUP.md`](docs/LOCAL_SETUP.md)

---

## Features

**Public site** — single-page home (hero, about, experience, services, products, blog slider, CTA) + crawlable routes: `/about`, `/experience`, `/education`, `/skills`, `/projects`, `/projects/[slug]`, `/blog`, `/blog/[slug]`, `/contact`, `/cv`. Content is **not hardcoded** — every section reads from Postgres.

**Blog** — Markdown/MDX stored in `posts.content`, rendered with `react-markdown` + `remark-gfm` + `rehype-sanitize`; draft → publish → unpublish → archive (`published_at`), categories/tags, related posts, reading progress, pagination, RSS at `/blog/rss.xml`, latest-post slider (`embla-carousel-react`).

**Admin CMS** — `/admin` (protected) with dashboard stats, CRUD for profile/experience/education/skills/projects/services/products/certifications/posts/categories/tags, media uploads, navigation/theme/CV/site settings. All mutations are **Server Actions** behind `requireAdmin()` + RLS.

**Global** — DB-driven navigation & theme tokens (CTA green locked to green range, via CSS variables — no dynamic Tailwind classes), `/cv` server-rendered + Storage PDF, GitHub widget (cached, non-blocking), `Cmd+K` / `Ctrl+K` command palette, sitemap/robots, `Person`/`BlogPosting`/`BreadcrumbList` JSON-LD, ISR revalidation.

---

## Tech Stack

| Layer               | Choice                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| App                 | Next.js 16.3.5 (App Router) + React 19.2.8 + TypeScript (strict) + Tailwind 4                                                         |
| DB / Auth / Storage | Supabase (Postgres + Auth email/password + Storage buckets: `avatars`, `project-images`, `blog-images`, `company-logos`, `documents`) |
| Hosting             | Vercel (preview + production), Hostinger domain                                                                                       |
| Blog rendering      | `react-markdown`, `remark-gfm`, `rehype-sanitize`, `embla-carousel-react`                                                             |
| Validation          | `zod`                                                                                                                                 |
| Icons               | `lucide-react`                                                                                                                        |
| Deployment          | GitHub → Vercel (push to `main` → auto-deploy)                                                                                        |

Architecture:

```
Hostinger (domain) → Vercel (Next.js) → Supabase (Postgres/Auth/Storage)
                         ↕
                       GitHub (source + CI)
```

Public pages are **Server Components + ISR**; admin pages are **dynamic/private**; sensitive writes never run in the browser.

---

## Design System

Dark base with section accents from `prd/design_concept.html:9`:

```css
--bg: #121214 --bg-raised: #17171a --bg-card: #1b1b1e --border: #232326 --text: #f4f2ec
  --text-dim: #e5e3dd --text-muted: #a9a7a0 --text-faint: #6f6d68 --green: #3ecf76
  (CTAs only, validated) --green-ink: #0d1a12 --about: #7d9c8a --experience: #e0a458
  --services: #6c8ee0 --products: #c97fd1 --blog: #5fb8c9;
```

Fonts: `Fraunces` (headings) + `Inter` (body) + `JetBrains Mono` (meta/terminal).  
Motion (terminal typing, quote rotator, scroll-reveal) respects `prefers-reduced-motion`.  
DB theme values map to **CSS variables**, never to dynamic Tailwind classnames (`AGENTS.md:422`).

Preview the concept: open `prd/design_concept.html` in a browser (switcher: Home / Blog listing / Single post / CV / Admin).

---

## Project Structure

```
src/
├── app/
│   ├── (public)/         # home, about, experience, education, skills, projects/[slug], blog, blog/[slug], services, products/[slug], cv, contact, sitemap.ts, robots.ts
│   ├── admin/            # layout (shell), login, dashboard, profile, experience, education, skills, projects, services, products, posts, categories, tags, certifications, navigation, theme, cv, messages, settings
│   ├── auth/callback/
│   └── layout.tsx, error.tsx, not-found.tsx
├── components/
│   ├── ui/               # Button, Input, Card, Dialog, Toast, DataTable, StatusBadge, …
│   ├── layout/           # Header, Footer, Section
│   ├── public/           # Hero, Timeline, ServiceCard, ProductCard, PostCard, Slider, ReadingProgress, GitHubWidget, CommandPalette
│   └── admin/            # Sidebar, Topbar, StatCard, ImageUploader, MarkdownEditor
├── features/             # per-domain: queries.ts, mutations.ts, schemas.ts, types.ts
├── lib/
│   ├── supabase/{client,server,middleware}.ts
│   ├── auth/{get-current-user,require-auth,require-admin}.ts
│   ├── validation/       # zod schemas
│   ├── seo/{metadata,structured-data}.ts
│   └── utils/{slug,reading-time,cn,colors}.ts
└── types/{database,content}.ts
supabase/
├── migrations/           # 001_schema.sql … 004_indexes.sql
└── seed.sql
prd/                      # PRD + technical plan + HTML concept + ultimate plan
docs/LOCAL_SETUP.md       # detailed local guide
```

Conventions: Server Components by default; `"use client"` only for state/events/browser APIs; domain logic in `features/` + `lib/`, not in page components (`AGENTS.md:52`).

---

## Quick Start

```bash
git clone https://github.com/<you>/portfolio.git
cd portfolio
npm install
cp .env.example .env.local   # fill Supabase keys + site URL + GitHub username
npm run dev                  # http://localhost:3000
```

Full guide: [`docs/LOCAL_SETUP.md`](docs/LOCAL_SETUP.md) (prereqs, Supabase cloud vs local, migrations, RLS, storage buckets, seed, auth, troubleshooting, deploy).

Environment:

```ini
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # server-only, never NEXT_PUBLIC_
NEXT_PUBLIC_SITE_URL=http://localhost:3000
GITHUB_USERNAME=tanmayjay
```

---

## Scripts

| Command            | Purpose                        |
| ------------------ | ------------------------------ |
| `npm run dev`      | Dev server (Turbopack)         |
| `npm run build`    | Production build               |
| `npm run start`    | Serve production build         |
| `npm run lint`     | ESLint (`eslint.config.mjs:1`) |
| `npx tsc --noEmit` | Typecheck (strict, no `any`)   |

CI (`.github/workflows/ci.yml`) runs `lint → typecheck → test → build` on PRs; PRs should not merge if checks fail.

---

## Content Model

17 entities: `profiles` (singleton), `experiences`, `education`, `skills`, `projects`, `services`, `products` (`beta/live/sunset`), `posts` (`draft/published/archived`), `categories`, `tags`, `post_categories`, `post_tags`, `certifications`, `contact_messages` (`new/read/replied/archived`), `site_settings` (singleton), `navigation_items`, `theme_settings` (singleton, `cta_green` validated), `cv_settings` (singleton). See `prd/prd.md:610` and `prd/ULTIMATE_IMPLEMENTATION_PLAN.md:3`.

---

## Security

- RLS on every table; public reads only for published/visible; no public INSERT/UPDATE/DELETE on portfolio data.
- Contact form: Server Action validates (Zod) → rate-limit/spam check → privileged insert (no direct anon write).
- `/admin/*` guarded by `middleware.ts` + `requireAdmin()` on every Server Action; service-role key never in browser.
- Checklist: `prd/prd.md:1397`.

---

## Roadmap

**MVP (M0–M10 in `prd/ULTIMATE_IMPLEMENTATION_PLAN.md:5`):** foundation → DB/RLS → auth → public portfolio → admin CMS → blog → media → contact → SEO/a11y/perf → hardening → custom domain.  
**V2 (deferred per `prd/prd.md:83`):** newsletter, comments, scheduling, revision history, full media library, multi-admin/RBAC, GitHub sync, AI-assisted writing.

---

## Contributing

Small PRs, conventional commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`), `npm run lint && npx tsc --noEmit && npm run build` green before push. See `AGENTS.md:751` for workflow and `Definition of Done`.

---

## License

Private — all rights reserved.

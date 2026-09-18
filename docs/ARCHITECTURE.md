# Architecture — Portfolio & Blog Platform

Technical reference for developers. For the plain-language feature tour,
see the [README](../README.md). For setup and hosting, see
[LOCAL_SETUP.md](LOCAL_SETUP.md) and [DEPLOYMENT.md](DEPLOYMENT.md).

---

## Tech Stack

| Layer               | Choice                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| App                 | Next.js 16.3.5 (App Router) + React 19.2.8 + TypeScript (strict) + Tailwind CSS 4                                                     |
| DB / Auth / Storage | Supabase (Postgres + Auth email/password + Storage buckets: `avatars`, `project-images`, `blog-images`, `company-logos`, `documents`) |
| Hosting             | Vercel (preview + production), Hostinger domain                                                                                       |
| Blog rendering      | `react-markdown`, `remark-gfm`, `rehype-sanitize`, `embla-carousel-react`                                                             |
| Validation          | `zod`                                                                                                                                 |
| Deployment          | GitHub → Vercel (push to `main` → auto-deploy)                                                                                        |

```
Hostinger (domain) → Vercel (Next.js) → Supabase (Postgres/Auth/Storage)
                         ↕
                       GitHub (source + CI)
```

---

## Rendering & Data

- Public pages are **React Server Components** with ISR (`revalidate = 60`
  on the home page); admin pages are dynamic/private.
- Mutations use **Server Actions** behind `requireAdmin()` — sensitive
  writes never run in the browser. No API routes just to call Supabase.
- Data access lives in `src/lib/data/` (one module per entity); UI
  components never issue raw Supabase queries.
- `src/lib/brand/presets.ts` holds the Dark/Light/Midnight theme presets;
  the live theme comes from the `theme_settings` row and is applied as CSS
  custom properties (`--bg-base`, `--accent-*`, …). Never build dynamic
  Tailwind class names from DB values — use
  `style={{ '--section-accent': color }}` instead.
- Homepage section order follows the visible navigation items
  (`resolveSectionOrder` in `src/components/public/home-sections.tsx`).
- Skill category cards sort by `skill_categories.display_order`;
  pills within a card sort by `skills.display_order`. Services, projects,
  and products also render in `display_order`.
- Blog posts sort by `published_at` descending; there is no manual post
  ordering (see Roadmap).
- Migrations live in `supabase/migrations/` (currently `001`–`040`) and
  `supabase/seed.sql` seeds a full demo dataset.

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx, blog/, projects/, services/, products/, cv, contact,
│   │   sitemap.ts, robots.ts, llms.txt …   # public routes
│   ├── admin/            # layout + login + dashboard + CRUD per entity
│   └── layout.tsx, error.tsx, not-found.tsx, globals.css
├── components/
│   ├── ui/               # Button, Input, Select, Textarea, …
│   ├── layout/           # Container, Header, Footer, SectionSeparator
│   ├── public/           # Hero, HomeSections, sliders, CommandPalette, …
│   ├── blog/             # UpvoteButton, ReadingProgress, …
│   ├── cv/               # CV rendering
│   └── admin/            # Shell, tables, QuickEdit, DeleteButton,
│                         # OrderableRows (drag-and-drop), BulkToolbar, …
├── lib/
│   ├── data/             # per-entity queries (posts, projects, skills, …)
│   ├── supabase/         # browser/server/static clients
│   ├── auth/             # requireAdmin and session helpers
│   ├── brand/            # theme presets + scheme detection
│   ├── validation/       # zod schemas (incl. per-entity)
│   ├── seo/              # metadata + JSON-LD (Person, BlogPosting, …)
│   ├── storage/, email/, contact/, github.ts, …
│   └── utils/            # slug, reading-time, colors, …
└── types/database.ts     # generated Supabase types
supabase/
├── migrations/           # 001 … 040
└── seed.sql
prd/                       # PRD + technical plan + HTML concept + backlog
docs/                      # LOCAL_SETUP, DEPLOYMENT, this file, cv/
```

Conventions (enforced, see `AGENTS.md`): Server Components by default,
`"use client"` only for state/events/browser APIs; 2-space indent, single
quotes, semicolons, Prettier-formatted; strict TypeScript, no `any`.

---

## Content Model

`profiles` (singleton) · `experiences` · `education` · `skills` (+
`skill_categories`, incl. locked `uncategorized`/`Other` fallback) ·
`project_skills` / `experience_skills` / `education_skills` /
`service_skills` junction tables (cascade on skill delete) · `projects` ·
`services` · `products` (`beta`/`live`/`sunset`) · `posts`
(`draft`/`published`/`archived`) · `categories` · `tags` ·
`post_categories` · `post_tags` · `certifications` · `contact_messages`
(`new`/`read`/`replied`/`archived`) · `site_settings` (singleton) ·
`navigation_items` · `theme_settings` (`frontend`/`admin` areas) ·
`cv_settings` (singleton) · `post_upvotes` · GitHub/integration settings.

Deleting a skill removes its junction links (with a usage warning in the
admin UI). Deleting a skill category moves its skills to `Other`.

---

## Security Model

- Row Level Security on every table; public reads only for
  published/visible content; no public INSERT/UPDATE/DELETE on portfolio
  data.
- `/admin/*` guarded by middleware plus `requireAdmin()` on every Server
  Action. The service-role key is server-only — never `NEXT_PUBLIC_*`.
- Contact form validates (Zod) with rate-limit/spam checks and uses a
  privileged insert (no direct anonymous writes).
- Admin mutations revalidate the affected public paths so content updates
  propagate through ISR.

---

## Checks

| Command                  | Purpose                            |
| ------------------------ | ---------------------------------- |
| `npm run dev`            | Dev server                         |
| `npm run build`          | Production build (also runs in CI) |
| `npm run lint`           | ESLint                             |
| `npx tsc --noEmit`       | Strict typecheck                   |
| `npm test`               | Unit tests (`tests/*.test.ts`)     |
| `npx prettier --check .` | Formatting                         |

CI (`.github/workflows/ci.yml`) runs lint → typecheck → test → build on
PRs. Keep commits focused with conventional prefixes (`feat:`, `fix:`,
`refactor:`, `docs:`, `chore:`).

---

## Roadmap (deferred ideas)

Newsletter, comments, post scheduling, revision history, full media
library, multi-admin/RBAC, GitHub sync, AI-assisted writing, manual blog
post ordering (`display_order` on `posts`).

# Local Development Setup — Portfolio & Blog Platform

> Stack: Next.js 16.3.5 + React 19.2.8 + Tailwind 4 + Supabase (Postgres/Auth/Storage) + Vercel  
> Source PRD: `prd/prd.md:4` · Technical plan: `prd/technical_implementation_plan.md:1` · Ultimate plan: `prd/ULTIMATE_IMPLEMENTATION_PLAN.md:1`

---

## 1. Prerequisites

| Tool                                  | Version                   | Check                |
| ------------------------------------- | ------------------------- | -------------------- |
| Node.js                               | LTS ≥ 20 (22 recommended) | `node -v`            |
| npm                                   | 10+ (bundled with Node)   | `npm -v`             |
| Git                                   | any recent                | `git --version`      |
| Supabase account                      | —                         | https://supabase.com |
| Vercel account (deploy)               | —                         | https://vercel.com   |
| Supabase CLI (optional, for local DB) | latest                    | `supabase --version` |

Install Supabase CLI (optional but recommended for migrations):

```bash
npm i -g supabase
# or
brew install supabase/tap/supabase
```

---

## 2. Clone & Install

```bash
git clone https://github.com/<you>/portfolio.git
cd portfolio
npm install
```

Verify the baseline builds (current codebase is stock `create-next-app` at `src/app/page.tsx:1`):

```bash
npm run build
npm run lint
npx tsc --noEmit
```

---

## 3. Environment Variables

Copy the example and fill values — never commit secrets (`AGENTS.md:623`, `prd/prd.md:1172`):

```bash
cp .env.example .env.local
```

`.env.example`:

```ini
# Supabase — public (safe for browser, prefixed NEXT_PUBLIC_)
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# Supabase — server-only (never expose to browser)
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Site
NEXT_PUBLIC_SITE_URL=http://localhost:3000
GITHUB_USERNAME=tanmayjay

# Optional (when wired)
# NEXT_PUBLIC_VERCEL_URL=
```

Where to find them: Supabase Dashboard → Project → Settings → API.

> Rule: only `NEXT_PUBLIC_*` is visible in the browser. `SUPABASE_SERVICE_ROLE_KEY` must remain server-only (`prd/prd.md:925`, `AGENTS.md:638`).

`.env.local` is already in `.gitignore:33` — do not rename it.

---

## 4. Supabase Project Setup (Cloud — fastest path)

### 4.1 Create project

1. https://supabase.com → New Project → pick region closest to Vercel.
2. Save the DB password.
3. Wait for provisioning, then copy `URL` + `anon key` + `service_role key` into `.env.local`.

### 4.2 Run migrations

Until `supabase/migrations/` exists, create it per `prd/technical_implementation_plan.md:289`:

```bash
supabase link --project-ref <project-ref>
supabase db push        # applies supabase/migrations/*.sql
# or, if using SQL Editor, paste migrations in order:
# 001_initial_schema.sql → 002_rls_policies.sql → 003_storage.sql → 004_indexes.sql
```

Schema, RLS, indexes, and `updated_at` triggers are defined in `prd/technical_implementation_plan.md:324` and `prd/ULTIMATE_IMPLEMENTATION_PLAN.md:3`.

### 4.3 Storage buckets

Create 5 buckets via Dashboard → Storage (private by default, `prd/technical_implementation_plan.md:65`):

```
avatars
project-images
blog-images
company-logos
documents          # CV PDF
```

Enforce MIME `image/webp,image/jpeg,image/png,image/avif,application/pdf` and size limits (e.g. 5 MB images, 10 MB PDF) in bucket policies or server validation.

### 4.4 Seed data

```bash
psql "$DATABASE_URL" -f supabase/seed.sql
# or paste supabase/seed.sql into SQL Editor
```

Seed creates: 1 profile, 3 experiences, 1 education, 8 skills, 2 projects/services/products, categories/tags, 2 posts (1 draft, 1 published), navigation_items (6), theme_settings, cv_settings, site_settings (`prd/ULTIMATE_IMPLEMENTATION_PLAN.md:2.4`).

### 4.5 Auth — create admin user

Dashboard → Authentication → Users → Add User (email+password, auto-confirm).  
Disable public sign-ups: Authentication → Providers → Email → **Disable sign-ups** (no public registration per `prd/prd.md:534`).

Local Studio: `http://127.0.0.1:54323` → Authentication → Users → Add user.

> Note: Supabase CLI v2 has no `auth admin create user` subcommand — create users via Studio/Dashboard.

### 4.6 Generate typed clients

```bash
supabase gen types typescript --project-id <project-ref> > src/types/database.ts
```

`src/types/database.ts` is the source of truth for `src/features/*/queries.ts` (`AGENTS.md:246`).

---

## 5. Local Supabase (alternative — fully offline)

```bash
supabase init          # if not already
supabase start         # starts local Postgres + Auth + Storage
supabase status        # note API URL + anon/service keys → copy into .env.local
supabase db reset      # applies migrations + seed
```

Local Studio: http://localhost:54323

---

## 6. Run the App

```bash
npm run dev
# → http://localhost:3000
```

Routes to smoke-test:

| Route          | Expect                                                                                                                                 |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `/`            | Hero (terminal typing + quote rotator from `prd/design_concept.html:692`), about, experience timeline, services, products, blog slider |
| `/blog`        | Listing with filter pills (`prd/design_concept.html:148`)                                                                              |
| `/blog/[slug]` | Markdown post, reading progress, related posts                                                                                         |
| `/cv`          | Server-rendered + Download PDF                                                                                                         |
| `/admin/login` | Email/password → Supabase Auth                                                                                                         |
| `/admin`       | Dashboard stats + recently updated                                                                                                     |

`middleware.ts` protects `/admin/*` and refreshes sessions (`src/lib/supabase/middleware.ts:1`). Every admin Server Action must also call `requireAdmin()` (`src/lib/auth/require-admin.ts:1`).

---

## 7. Common Scripts

```bash
npm run dev        # start dev server (Turbopack)
npm run build      # production build (also runs in Vercel)
npm run start      # serve production build
npm run lint       # eslint (eslint.config.mjs:1)
npx tsc --noEmit   # typecheck (strict, no any per AGENTS.md:109)
```

CI (`.github/workflows/ci.yml`) runs `install → lint → typecheck → test → build` (`prd/technical_implementation_plan.md:1545`). PRs should not merge if CI fails.

---

## 8. Supabase SSR Wiring (what to expect in code)

```
src/lib/supabase/client.ts    # browser client (anon key)
src/lib/supabase/server.ts    # server client (cookies)
src/lib/supabase/middleware.ts# session refresh + route guard
src/middleware.ts              # Next.js middleware entry
```

Pattern per `prd/technical_implementation_plan.md:815`:

```ts
// Server Component
import { createServerClient } from '@/lib/supabase/server';
const supabase = await createServerClient();
const { data } = await supabase.from('posts').select('*').eq('status', 'published');

// Server Action
('use server');
import { requireAdmin } from '@/lib/auth/require-admin';
export async function publishPost(id: string) {
  await requireAdmin();
  // ... update + revalidatePath('/blog')
}
```

---

## 9. Image & PDF Upload

Do not store binaries in Postgres. Flow (`prd/technical_implementation_plan.md:1191`):

```
Admin picks file → client validates MIME/size → requireAdmin() → upload to Storage bucket → save storage_path in DB → preview via next/image
```

Predictable paths: `blog/{post-id}/featured.webp`, `projects/{project-id}/cover.webp`, `profile/avatar.webp`, `companies/{exp-id}/logo.webp`, `documents/cv.pdf`.

---

## 10. Troubleshooting

| Symptom                               | Fix                                                                                                                                         |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `Missing NEXT_PUBLIC_SUPABASE_URL`    | `.env.local` not loaded — restart `npm run dev` after editing                                                                               |
| `Auth session missing` on `/admin`    | Check `src/middleware.ts` + cookie handling in `src/lib/supabase/middleware.ts`; confirm Supabase Auth user exists and sign-ups disabled    |
| `relation does not exist`             | Migrations not applied — run `supabase db push` or re-apply via SQL Editor                                                                  |
| `new row violates RLS`                | RLS too strict — verify policies in `002_rls_policies.sql`; anon should only read published/visible; writes via service-role/Server Actions |
| `403 Storage`                         | Bucket is private — use server-side signed URL or make bucket public for that asset                                                         |
| Draft appears on `/blog`              | Query must filter `status='published'`; add index `posts(status,published_at)`                                                              |
| `cta_green` accepts any color         | Enforce green-hue validator in `src/lib/utils/colors.ts:1` and server-side check                                                            |
| Port 3000 in use                      | `PORT=3001 npm run dev` or `lsof -i :3000`                                                                                                  |
| Types out of date after schema change | Re-run `supabase gen types typescript` → `src/types/database.ts`                                                                            |

---

## 11. Deploy to Vercel (when ready)

```bash
vercel link
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add NEXT_PUBLIC_SITE_URL   # https://yourdomain.com
vercel --prod
```

GitHub → Vercel auto-deploy: push to `main` → preview; merge → production (`prd/prd.md:1211`).  
Custom domain (Hostinger → Vercel): Hostinger DNS → Vercel custom domain → HTTPS auto; choose apex vs `www` canonical (`prd/prd.md:1221`, `prd/technical_implementation_plan.md:1768`). No Hostinger hosting package needed.

---

## 12. Security Checklist Before Going Live

From `prd/prd.md:1397` and `prd/technical_implementation_plan.md:1746`:

- [ ] RLS enabled on all tables, anon cannot read drafts/private rows
- [ ] `SUPABASE_SERVICE_ROLE_KEY` never in client bundle (`grep -r SERVICE_ROLE src/`)
- [ ] `/admin/*` protected by middleware + `requireAdmin()` on every mutation
- [ ] Server-side Zod validation on all forms; file MIME/size enforced
- [ ] Contact form rate-limited + spam-checked; no direct anon INSERT
- [ ] No secrets in Git (`.env.local` ignored, Vercel env set)
- [ ] `npm audit` clean, error messages don't leak internals
- [ ] Backups/PITR enabled in Supabase

---

## 13. Where to Go Next

1. Read `prd/ULTIMATE_IMPLEMENTATION_PLAN.md:5` — milestones M0–M10 are your issue backlog.
2. Start with **M0+M1** (foundation + design tokens → `src/app/globals.css:1`).
3. Land **M2** migrations before branching feature work.
4. Keep PRs small, conventional (`feat:`, `fix:`, `refactor:` per `AGENTS.md:773`), and green on CI.

Questions? Open an issue with label `question` and reference `prd/prd.md:line` or `AGENTS.md:line`.

# Deployment — Vercel + Supabase + Hostinger

## Vercel env

Set in Vercel Dashboard → Project → Settings → Environment Variables (Production + Preview):

- `NEXT_PUBLIC_SUPABASE_URL` — from Supabase Cloud dashboard (anon public)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — anon/publishable key (public)
- `SUPABASE_SERVICE_ROLE_KEY` — service_role (server-only, never NEXT_PUBLIC_)
- `NEXT_PUBLIC_SITE_URL` — `https://yourdomain.com`
- `GITHUB_USERNAME` — `tanmayjay` (optional, public API)

Verify: no `SUPABASE_SERVICE_ROLE_KEY` in client bundle (`grep -R NEXT_PUBLIC.*SERVICE src/` should be empty — done).

## Supabase Cloud

```bash
supabase link --project-ref <ref>
supabase db push   # applies supabase/migrations/*.sql
# seed only if needed (service-role):
# psql "$DATABASE_URL" < supabase/seed.sql
```

Storage buckets are in 003_storage.sql (private). Create admin user:

```bash
node scripts/create-admin.mjs # uses auth.admin.createUser with service_role
```

## Hostinger DNS → Vercel

1. Vercel → Settings → Domains → Add `yourdomain.com` + `www.yourdomain.com`.
2. Hostinger → DNS → add records Vercel shows:
   - Apex: `A 76.76.21.21` or `CNAME cname.vercel-dns.com` (per Vercel)
   - `www` CNAME `cname.vercel-dns.com`
3. Wait for provisioning; verify `https://yourdomain.com` and `https://www.yourdomain.com` both 200 and `www` → apex canonical via Vercel redirect.

## Go-live checklist

- [ ] `npm run build` + `npx tsc --noEmit` + `npm run lint` green
- [ ] RLS: `supabase/migrations/002_rls_policies.sql` public only published, `contact_messages` no anon write (tested via anon insert blocked)
- [ ] Auth: `supabase/config.toml` top-level `enable_signup=false`, `auth.email.enable_signup=true` (login works, signup blocked — verified)
- [ ] Validation: zod on all Server Actions + client hints, file MIME/size per bucket
- [ ] Secrets: `.env.local` not tracked, `.env.example` only placeholders, `NEXT_PUBLIC_` audit clean
- [ ] SEO: `layout generateMetadata` metadataBase/canonical/OG/twitter, `sitemap.ts` + `robots.ts` + `/blog/rss.xml`, `BlogPosting`/`BreadcrumbList`/`Person` JSON-LD, no secrets in meta
- [ ] Images: `next.config.ts` remotePatterns + AVIF/WebP, `next/image` lazy, no >500KB hero
- [ ] Manual QA: mobile, keyboard (Tab, Cmd+K palette), `prefers-reduced-motion`, axe, Lighthouse 90/95 target
- [ ] Backup: Supabase PITR/dashboard backups; restore drill `supabase db reset && psql < seed`

Preview deploys on every `main` push via GitHub → Vercel.

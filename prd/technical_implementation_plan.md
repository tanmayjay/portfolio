# Technical Implementation Plan

## Software Engineer Portfolio & Blog Platform

**Based on PRD:** Software Engineer Portfolio & Blog Platform v1.1  
**Implementation stack:** Next.js + React + TypeScript + Tailwind CSS +
Supabase PostgreSQL/Auth/Storage + Vercel + GitHub  
**Target:** Production-ready personal portfolio, blog, and private admin
CMS

------------------------------------------------------------------------

# 1. Technical Decisions

## 1.1 Application

Use:

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Server Components by default
- Client Components only where interaction requires browser state/events

Do not create a separate frontend and backend application for v1.

The Next.js application will contain:

- Public routes
- Admin routes
- Server Actions
- Server-side data access
- Authentication/session handling
- Metadata generation

## 1.2 Database

Use Supabase PostgreSQL.

Database responsibilities:

- Portfolio content
- Blog content
- Categories/tags
- Contact submissions
- Admin authorization metadata where needed

## 1.3 Authentication

Use Supabase Auth with email/password.

There is initially one administrator.

Important: authentication and authorization are separate concerns.

- Supabase Auth proves identity.
- Database RLS and server-side authorization control what the
  authenticated user may do.

## 1.4 Storage

Use Supabase Storage initially.

Buckets:

``` text
avatars
project-images
blog-images
company-logos
documents
```

Keep buckets private by default unless files genuinely need public
access.

For public images, use controlled public URLs or signed URLs as
appropriate.

## 1.5 Deployment

Use Vercel.

GitHub is the source of truth.

Deployment flow:

``` text
Local
  ↓
Git
  ↓
GitHub
  ↓
Vercel Preview
  ↓
Production
```

------------------------------------------------------------------------

# 2. Repository Structure

Recommended structure:

``` text
portfolio/
├── .github/
│   └── workflows/
│
├── public/
│   ├── favicon.ico
│   └── ...
│
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   ├── about/
│   │   │   ├── experience/
│   │   │   ├── education/
│   │   │   ├── skills/
│   │   │   ├── projects/
│   │   │   │   └── [slug]/
│   │   │   ├── blog/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/
│   │   │   ├── services/
│   │   │   ├── products/
│   │   │   │   └── [slug]/
│   │   │   ├── cv/
│   │   │   ├── contact/
│   │   │   ├── sitemap.ts
│   │   │   └── robots.ts
│   │   │
│   │   ├── admin/
│   │   │   ├── login/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── profile/
│   │   │   ├── experience/
│   │   │   ├── education/
│   │   │   ├── skills/
│   │   │   ├── projects/
│   │   │   ├── services/
│   │   │   ├── products/
│   │   │   ├── navigation/
│   │   │   ├── theme/
│   │   │   ├── cv/
│   │   │   ├── posts/
│   │   │   ├── categories/
│   │   │   ├── tags/
│   │   │   ├── certifications/
│   │   │   ├── messages/
│   │   │   └── settings/
│   │   │
│   │   ├── auth/
│   │   │   ├── callback/
│   │   │   └── ...
│   │   │
│   │   ├── error.tsx
│   │   ├── not-found.tsx
│   │   └── layout.tsx
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── public/
│   │   └── admin/
│   │
│   ├── features/
│   │   ├── profile/
│   │   ├── experience/
│   │   ├── education/
│   │   ├── skills/
│   │   ├── projects/
│   │   ├── services/
│   │   ├── products/
│   │   ├── navigation/
│   │   ├── theme/
│   │   ├── cv/
│   │   ├── posts/
│   │   ├── categories/
│   │   ├── tags/
│   │   ├── certifications/
│   │   ├── messages/
│   │   └── settings/
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts
│   │   │   ├── server.ts
│   │   │   └── middleware.ts
│   │   ├── auth/
│   │   ├── db/
│   │   ├── storage/
│   │   ├── validation/
│   │   ├── seo/
│   │   └── utils/
│   │
│   ├── types/
│   │   ├── database.ts
│   │   ├── content.ts
│   │   └── admin.ts
│   │
│   └── middleware.ts
│
├── supabase/
│   ├── migrations/
│   ├── seed.sql
│   └── config.toml
│
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

### Architectural rule

Keep domain logic out of page components.

A page should orchestrate data retrieval and rendering; reusable
business/data logic belongs under `features/` and `lib/`.

------------------------------------------------------------------------

# 3. Dependency Plan

Initial dependencies should be kept intentionally small.

Core:

``` text
next
react
react-dom
typescript
tailwindcss
```

Supabase:

``` text
@supabase/ssr
@supabase/supabase-js
```

Validation:

``` text
zod
```

Blog rendering:

``` text
react-markdown
remark-gfm
rehype-sanitize
├── embla-carousel-react
embla-carousel-react
```

Potential UI primitives:

``` text
lucide-react
```

Only add a UI framework or component library if it provides genuine
value. Avoid installing a large component library just for basic admin
CRUD screens.

For the editor, start with Markdown rather than immediately introducing
a heavy rich-text editor.

------------------------------------------------------------------------

# 4. Database Implementation

## 4.1 Migration Strategy

Never create production schema manually without recording it.

Use Supabase migrations:

``` text
supabase/migrations/
    001_initial_schema.sql
    002_rls_policies.sql
    003_storage.sql
    004_indexes.sql
```

All schema changes should be committed to Git.

## 4.2 IDs

Use UUID primary keys.

Recommended:

``` sql
id uuid primary key default gen_random_uuid()
```

## 4.3 Timestamps

Use:

``` sql
created_at timestamptz not null default now()
updated_at timestamptz not null default now()
```

Add an update trigger where appropriate.

------------------------------------------------------------------------

# 5. Refined Database Schema

The PRD schema should be slightly refined before implementation.

## profiles

One-row logical singleton.

``` text
id
name
headline
bio
short_bio
email
phone
location
profile_image_url
resume_url
github_url
linkedin_url
twitter_url
website_url
created_at
updated_at
```

Add a constraint or application rule so only one profile record exists.

## experiences

``` text
id
company
position
employment_type
location
start_date
end_date
is_current
summary
description
company_url
company_logo_url
display_order
created_at
updated_at
```

Validation:

- `start_date <= end_date` when end date exists.
- Only one current record if that is the desired UX.
- `end_date` must be null when `is_current = true`.

## education

``` text
id
institution
degree
field
start_date
end_date
description
institution_url
logo_url
display_order
created_at
updated_at
```

## skills

``` text
id
name
category
icon
years_experience
is_featured
display_order
created_at
updated_at
```

Prefer a category enum/table rather than arbitrary strings if categories
need management.

## projects

``` text
id
title
slug
short_description
description
image_url
github_url
live_url
status
start_date
end_date
is_featured
display_order
created_at
updated_at
```

Add a unique index on `slug`.

## services

``` text
id
title
slug
description
image_url
cta_label
cta_url
display_order
is_featured
is_visible
created_at
updated_at
```

Unique `slug`.

## products

``` text
id
title
slug
description
image_url
cta_label
cta_url
display_order
is_featured
status
created_at
updated_at
```

Unique `slug`. Constrain status to `beta`, `live`, or `sunset`.

Default public detail route: `/products/[slug]`. Keep the presentation
lightweight rather than blog-like.

## posts

``` text
id
title
slug
excerpt
content
featured_image_url
status
published_at
seo_title
seo_description
og_image_url
canonical_url
created_at
updated_at
```

Add:

``` text
unique(slug)
check(status)
```

Use a constrained status:

``` text
draft
published
archived
```

## categories

``` text
id
name
slug
description
created_at
updated_at
```

Unique slug.

## tags

``` text
id
name
slug
created_at
updated_at
```

Unique slug.

## post_categories

``` text
post_id
category_id
```

Composite primary key:

``` text
(post_id, category_id)
```

## post_tags

``` text
post_id
tag_id
```

Composite primary key:

``` text
(post_id, tag_id)
```

## certifications

``` text
id
name
issuer
issue_date
expiry_date
credential_url
credential_id
description
display_order
created_at
updated_at
```

## contact_messages

``` text
id
name
email
subject
message
status
created_at
```

Status:

``` text
new
read
replied
archived
```

## site_settings

Singleton configuration record:

``` text
id
site_name
site_description
default_seo_title
default_seo_description
default_og_image_url
favicon_url
updated_at
```

## navigation_items

``` text
id
label
href
item_type
display_order
is_visible
open_in_new_tab
created_at
updated_at
```

`item_type`: `route`, `anchor`, or `external`.

## theme_settings

Singleton design-token record:

``` text
id
bg_base
accent_about
accent_experience
accent_services
accent_products
accent_blog
cta_green
updated_at
```

Validate color values server-side. Lock or constrain `cta_green` to a
green range.

Map the values to CSS custom properties:

``` css
--bg-base
--accent-about
--accent-experience
--accent-services
--accent-products
--accent-blog
--cta-green
```

Do not construct dynamic Tailwind classes from database colors.

## cv_settings

``` text
id
title
subtitle
pdf_storage_path
pdf_url
seo_title
seo_description
is_indexable
updated_at
```

The public CV is `/cv`, server-rendered and crawlable.

------------------------------------------------------------------------

# 6. Indexing Strategy

Initial indexes:

``` text
posts.slug
posts.status
posts.published_at
posts.created_at

projects.slug
projects.is_featured
projects.display_order

services.slug
services.is_featured
services.display_order

products.slug
products.is_featured
products.display_order
products.status

experiences.display_order
experiences.start_date

education.display_order

skills.category
skills.display_order

categories.slug
tags.slug

contact_messages.status
contact_messages.created_at

navigation_items.display_order
navigation_items.is_visible
```

For blog listing:

``` sql
where status = 'published'
order by published_at desc
```

should have an appropriate composite index if traffic/content volume
later warrants it.

Do not prematurely optimize.

------------------------------------------------------------------------

# 7. Row Level Security

RLS is a core security boundary.

## Public reads

Public users can read:

- Profile
- Published posts
- Services
- Products
- Navigation items
- Site/theme/CV settings
- Categories
- Tags
- Public projects
- Public experiences
- Public education
- Public skills
- Public certifications
- Public services
- Public products
- Visible navigation items
- Public site/theme/CV settings

## Public writes

Public users should have:

``` text
NO direct INSERT
NO direct UPDATE
NO direct DELETE
```

for portfolio data.

## Contact form

Do not give the public unrestricted database access to arbitrary
contact-message operations.

Preferred implementation:

``` text
Public form
   ↓
Next.js Server Action
   ↓
Validate
   ↓
Spam/rate-limit checks
   ↓
Privileged insert
   ↓
contact_messages
```

## Admin

Authenticated admin may:

- Read all content.
- Create content.
- Update content.
- Delete content.

Do not use “logged in” as the only authorization rule if the system may
later support more than one role.

Create an authorization abstraction now, even if it initially returns
one admin role.

------------------------------------------------------------------------

# 8. Authentication Architecture

## Login

``` text
/admin/login
      ↓
Supabase Auth
      ↓
Session cookie
      ↓
Admin route
```

Use `@supabase/ssr` for server-side session handling.

## Route protection

Protect `/admin/*` using middleware plus server-side checks.

Middleware should improve routing UX but must not be the only security
boundary.

Every sensitive Server Action should verify:

``` text
authenticated
+
authorized
```

## Logout

Invalidate the Supabase session and redirect to `/admin/login`.

## Password reset

Use Supabase’s password-reset flow.

No public signup page.

------------------------------------------------------------------------

# 9. Authorization Abstraction

Create:

``` text
src/lib/auth/
    get-current-user.ts
    require-auth.ts
    require-admin.ts
```

Conceptually:

``` text
requireAdmin()
    ↓
Get authenticated user
    ↓
Verify administrator authorization
    ↓
Return user
```

All admin mutations should call this before modifying data.

This prevents security logic from being duplicated throughout the
application.

------------------------------------------------------------------------

# 10. Data Access Layer

Avoid calling Supabase directly from every UI component.

Create domain-level functions.

Example:

``` text
src/features/posts/
    queries.ts
    mutations.ts
    schemas.ts
    types.ts
```

Queries:

``` text
getPublishedPosts()
getPublishedPostBySlug()
getAdminPosts()
getPostById()
```

Mutations:

``` text
createPost()
updatePost()
publishPost()
unpublishPost()
archivePost()
deletePost()
```

The same pattern applies to projects, experience, skills, etc.

------------------------------------------------------------------------

# 11. Server Actions vs Route Handlers

Use **Server Actions** for admin mutations where practical:

``` text
createPost()
updatePost()
deletePost()
publishPost()
```

Use Route Handlers only when an HTTP endpoint is genuinely useful.

Examples where Route Handlers may make sense:

``` text
/api/contact
/api/revalidate
```

Do not create REST endpoints simply because a database exists.

For a single Next.js application, Server Actions keep the architecture
simpler.

------------------------------------------------------------------------

# 12. Public Data Fetching

Public pages should primarily use Server Components.

Example:

``` text
Blog page
   ↓
Server Component
   ↓
getPublishedPosts()
   ↓
Supabase
   ↓
render HTML
```

Do not fetch public portfolio data from the browser unless there is a
genuine interactive requirement.

Benefits:

- Less client JavaScript.
- Better SEO.
- Better security.
- Simpler code.

------------------------------------------------------------------------

# 13. Caching and Revalidation

Public content is relatively stable.

Use Next.js caching/revalidation for:

- Profile
- Experience
- Education
- Skills
- Projects
- Published posts

Admin pages should use dynamic/private rendering.

After a mutation:

``` text
Admin publishes post
       ↓
Database update
       ↓
revalidatePath('/blog')
revalidatePath('/blog/[slug]')
       ↓
Public page reflects change
```

The exact cache APIs should be selected according to the current Next.js
version during implementation.

------------------------------------------------------------------------

# 14. Blog Implementation

## Content Format

Store Markdown in the database:

``` text
posts.content
```

Example:

``` markdown
# Building My First AI Tool

This is the introduction.

## Architecture

...

- Next.js
- PostgreSQL
- AI API
```

Render with:

``` text
react-markdown
remark-gfm
rehype-sanitize
├── embla-carousel-react
embla-carousel-react
```

Never render arbitrary HTML without sanitization.

## Slugs

Automatically generate a slug from title.

Example:

``` text
Building AI Tools in 2026
        ↓
building-ai-tools-in-2026
```

Allow manual editing before publishing.

## Reading Time

Calculate reading time from the content.

This does not need to be stored unless analytics/reporting later
requires it.

## Preview

Admin should be able to preview draft content.

Preferred approach:

``` text
/admin/posts/[id]/preview
```

The preview route must be protected and must never expose drafts through
public routes.

------------------------------------------------------------------------

# 15. Admin UI Architecture

Use a persistent admin shell:

``` text
AdminLayout
├── Sidebar
├── Header
└── Main content
```

Sidebar:

``` text
Dashboard
Profile
Experience
Education
Skills
Projects
Blog
  ├── Posts
  ├── Categories
  └── Tags
Certifications
Services
Products
Navigation
Theme
CV
Messages
Settings
Logout
```

Use reusable CRUD components:

``` text
DataTable
Form
ConfirmDialog
DeleteDialog
EmptyState
Pagination
SearchInput
StatusBadge
ImageUploader
MarkdownEditor
Toast
```

Avoid building each CRUD page from scratch.

------------------------------------------------------------------------

# 16. CRUD Page Pattern

Every admin collection should follow:

``` text
List
  ↓
Create
  ↓
Edit
  ↓
Delete
```

Example:

``` text
/admin/projects

[New Project]

Search
Filter

Project table
--------------------------------
Title       Status      Actions
Project A   Active      Edit Delete
Project B   Archived    Edit Delete
```

Forms should use schema validation.

Recommended:

``` text
Zod schema
   ↓
Client validation
   +
Server validation
```

Never rely solely on client-side validation.

------------------------------------------------------------------------

# 17. Image Upload Architecture

Recommended flow:

``` text
Admin selects image
       ↓
Client validates type/size
       ↓
Server authorization
       ↓
Upload to Supabase Storage
       ↓
Receive storage path
       ↓
Save path/URL in database
```

Do not store image binaries inside PostgreSQL.

Store:

``` text
storage_path
```

or the appropriate URL reference.

Use predictable storage paths:

``` text
blog/{post-id}/featured.webp
projects/{project-id}/cover.webp
profile/avatar.webp
companies/{experience-id}/logo.webp
```

Avoid orphaned files by deleting/replacing old files when appropriate.

------------------------------------------------------------------------

# 18. Contact Form

Flow:

``` text
Visitor
  ↓
Contact form
  ↓
Zod validation
  ↓
Server Action
  ↓
Spam/rate limit
  ↓
Database
  ↓
Admin inbox
```

Do not expose a database INSERT endpoint directly to anonymous browsers.

Future email notification can be added without changing the public form
contract.

------------------------------------------------------------------------

# 19. SEO Implementation

Create a shared SEO utility.

Example concept:

``` text
src/lib/seo/
    metadata.ts
    structured-data.ts
```

Use Next.js Metadata APIs.

Each page should define:

- title
- description
- canonical URL
- Open Graph
- Twitter/X metadata

Blog pages should generate:

``` text
Article
```

structured data.

Add:

``` text
src/app/sitemap.ts
src/app/robots.ts
```

Sitemap should include:

- Public static pages
- Published projects
- Published blog posts

Never include:

``` text
/admin
draft posts
private pages
```

------------------------------------------------------------------------

# 20. Design System

Before building pages, establish basic design tokens:

- Typography scale
- Spacing scale
- Border radius
- Shadows
- Container widths
- Breakpoints
- Dark base theme as the v1 visual baseline.
- CSS custom-property design tokens.
- Section-specific accent tokens.
- Green reserved for CTAs.
- Button variants
- Form controls
- Card styles

Build shared components first:

``` text
Button
Input
Textarea
Select
Badge
Card
Dialog
Dropdown
Toast
Skeleton
```

Runtime theme tokens:

``` css
:root {
  --bg-base: #0d1117;
  --accent-about: #58a6ff;
  --accent-experience: #bc8cff;
  --accent-services: #f0883e;
  --accent-products: #ff7b72;
  --accent-blog: #5fb8c9;
  --cta-green: #238636;
}
```

Do not construct dynamic Tailwind classes from database colors. CSS
variables are the boundary between CMS-configured design tokens and the
UI.

The CTA green must be locked or validated to an allowed green range.

Do not spend excessive time on animation before core functionality
works.

------------------------------------------------------------------------

# 21. Performance Strategy

Rules:

1.  Server Components by default.
2.  Client Components only when necessary.
3.  Use `next/image`.
4.  Optimize uploaded images.
5.  Avoid giant client-side libraries.
6.  Paginate blog posts.
7.  Cache stable public queries.
8.  Avoid N+1 database queries.
9.  Use database joins/selects efficiently.
10. Test production builds.

Target from PRD:

``` text
Performance       90+
SEO               95+
Accessibility     90+
Best Practices    95+
```

These are targets, not reasons to block useful functionality during
early development.

------------------------------------------------------------------------

# 22. Testing Strategy

## Unit Tests

Test:

- Slug generation.
- Reading-time calculation.
- Validation schemas.
- Permission helpers.
- Content transformations.

## Integration Tests

Test:

- Authentication.
- CRUD operations.
- Publishing workflow.
- RLS behavior.
- Contact submission.
- Image upload.

## End-to-End Tests

Critical flows:

``` text
Admin login
Create project
Edit project
Delete project

Create blog draft
Preview draft
Publish post
View public post
Unpublish post

Submit contact form
View message in admin
Change message status
```

Use Playwright for end-to-end tests if the project needs automated
browser coverage.

------------------------------------------------------------------------

# 23. Development Environments

Minimum:

``` text
Development
Production
```

Recommended:

``` text
Local
Preview
Production
```

Supabase should ideally have separate development and production
projects once the application becomes established.

Do not experiment directly against production.

------------------------------------------------------------------------

# 24. Environment Variables

`.env.local`:

``` text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=
GITHUB_USERNAME=
```

Rules:

- `.env.local` never committed.
- `.env.example` committed with empty/example values.
- Service-role key is server-only.
- Never expose secrets in client components.
- Configure production values in Vercel.

------------------------------------------------------------------------

# 25. Git Workflow

Recommended:

``` text
main
  ↓
production
```

For features:

``` text
feature/admin-projects
feature/blog-editor
feature/contact-form
```

Workflow:

``` text
Create branch
    ↓
Implement
    ↓
Run lint/typecheck/tests
    ↓
Push
    ↓
Pull Request
    ↓
Vercel Preview
    ↓
Review
    ↓
Merge
    ↓
Production
```

Commit style should be consistent:

``` text
feat: add project management
feat: add blog publishing
fix: prevent draft posts from public queries
refactor: extract post data access
docs: update setup instructions
```

------------------------------------------------------------------------

# 26. CI Checks

GitHub CI should eventually run:

``` text
npm install
npm run lint
npm run typecheck
npm run test
npm run build
```

A pull request should not merge if required checks fail.

------------------------------------------------------------------------

# 27. Implementation Sequence

## Milestone 0 — Accounts and Infrastructure

Tasks:

- Purchase domain.
- Create GitHub repository.
- Create Vercel account.
- Create Supabase account/project.
- Install Node.js.
- Configure local environment.
- Create Next.js project.
- Push initial project.
- Deploy to Vercel.

**Exit criteria:** Basic Next.js application is live on a Vercel URL.

------------------------------------------------------------------------

## Milestone 1 — Foundation

Tasks:

- Establish repository structure.
- Configure Tailwind.
- Configure ESLint.
- Add Supabase SSR clients.
- Configure environment variables.
- Add error/not-found/loading states.
- Establish basic design system.
- Add shared layout/navigation.
- Add metadata foundation.

**Exit criteria:** Application foundation is stable and ready for
feature development.

------------------------------------------------------------------------

## Milestone 2 — Database

Tasks:

- Create migrations.
- Create tables.
- Add constraints.
- Add indexes.
- Add updated-at triggers.
- Configure RLS.
- Create seed data.
- Generate TypeScript database types.

**Exit criteria:** Database schema can be recreated from migrations and
seeded locally/development.

------------------------------------------------------------------------

## Milestone 3 — Authentication

Tasks:

- Configure Supabase Auth.
- Create admin user.
- Build login page.
- Build logout.
- Build password reset.
- Add session handling.
- Protect admin routes.
- Implement `requireAdmin()`.

**Exit criteria:** Unauthenticated users cannot access admin
functionality.

------------------------------------------------------------------------

## Milestone 4 — Public Portfolio

Implement in this order:

1.  Global layout.
2.  Home.
3.  Profile/About.
4.  Experience.
5.  Education.
6.  Skills.
7.  Projects.
8.  Project details.
9.  Contact.

**Exit criteria:** Complete portfolio is usable without the blog.

------------------------------------------------------------------------

## Milestone 5 — Admin Portfolio CMS

Implement:

1.  Dashboard.
2.  Profile.
3.  Experience.
4.  Education.
5.  Skills.
6.  Projects.
7.  Services.
8.  Products.
9.  Certifications.
10. Navigation/theme/CV configuration.
11. Site settings.

Each should have:

``` text
List
Create
Edit
Delete
Validation
Loading state
Error state
Empty state
```

**Exit criteria:** Portfolio content can be managed without touching
code.

------------------------------------------------------------------------

## Milestone 6 — Blog

Implement:

1.  Categories.
2.  Tags.
3.  Posts table.
4.  Markdown editor.
5.  Drafts.
6.  Preview.
7.  Publish.
8.  Unpublish.
9.  Archive.
10. Public blog listing.
11. Public post page.
12. SEO metadata.
13. Sitemap integration.
14. RSS feed.
15. Latest-post slider.
16. Reading progress and related posts.

**Exit criteria:** Complete end-to-end blog publishing workflow works.

------------------------------------------------------------------------

## Milestone 7 — Media

Implement:

- Profile image upload.
- Project images.
- Company logos.
- Blog featured images.
- Resume upload.
- Image replacement/deletion.
- File validation.

**Exit criteria:** Admin can manage required media without external
manual uploads.

------------------------------------------------------------------------

## Milestone 8 — Contact Management

Implement:

- Contact form.
- Validation.
- Spam/rate limiting.
- Database storage.
- Admin inbox.
- Message statuses.

**Exit criteria:** Contact flow works securely end-to-end.

------------------------------------------------------------------------

## Milestone 9 — Production Hardening

Tasks:

- Security review.
- RLS review.
- Authentication review.
- Dependency audit.
- Performance audit.
- Accessibility audit.
- SEO audit.
- Structured-data validation.
- RSS validation.
- Theme-token validation.
- Mobile testing.
- Error handling.
- Backup/recovery review.
- Production environment verification.

**Exit criteria:** Application is production-ready.

------------------------------------------------------------------------

## Milestone 10 — Custom Domain

After production is stable:

``` text
Hostinger domain
       ↓
Vercel custom domain
       ↓
DNS configuration
       ↓
HTTPS
```

Verify:

``` text
https://yourdomain.com
https://www.yourdomain.com
```

Choose one canonical domain and redirect the other.

------------------------------------------------------------------------

# 28. Suggested First Sprint

Do not start by implementing every PRD requirement.

Sprint 1 should be:

``` text
[ ] Create GitHub repo
[ ] Create Next.js project
[ ] Configure TypeScript
[ ] Configure Tailwind
[ ] Create basic layout
[ ] Create Home page
[ ] Create About page
[ ] Create Vercel project
[ ] Deploy
```

Goal:

> Get a polished but static-looking shell live before introducing the
> database.

Sprint 2:

``` text
[ ] Create Supabase project
[ ] Create initial schema
[ ] Configure Supabase SSR
[ ] Seed profile/experience/projects
[ ] Render data from PostgreSQL
```

Sprint 3:

``` text
[ ] Supabase Auth
[ ] Admin login
[ ] Protected admin layout
[ ] Dashboard
```

Sprint 4:

``` text
[ ] Project CRUD
[ ] Experience CRUD
[ ] Profile CRUD
```

Sprint 5:

``` text
[ ] Blog
[ ] Markdown editor
[ ] Draft/publish workflow
[ ] Public blog
```

Then media, contact, SEO/performance hardening, and domain.

------------------------------------------------------------------------

# 29. Definition of Technical Completion

The implementation is technically complete when:

- The entire database is represented by migrations.
- Production database has RLS enabled.
- No service-role secret reaches the browser.
- Admin routes are protected.
- Admin mutations perform server-side authorization.
- Public pages cannot access drafts.
- All major content types have CRUD operations.
- Blog publishing works without redeployment.
- Services/products can be managed without redeployment.
- Navigation can be changed without redeployment.
- Theme tokens can be changed without redeployment and CTA-green
  constraints hold.
- `/cv` is crawlable and its PDF downloads from managed storage.
- RSS is generated from published posts only.
- Required structured data is present.
- Images are stored outside PostgreSQL.
- Public pages are server-rendered/cached appropriately.
- Sitemap, robots.txt, and RSS are correct.
- Custom domain works over HTTPS.
- GitHub → Vercel deployment works.
- TypeScript passes.
- ESLint passes.
- Production build passes.
- Critical E2E flows pass.
- Mobile layout is usable.
- Lighthouse targets are reasonably achieved.

------------------------------------------------------------------------

# 30. Architectural Principles

## Keep it simple

This is a personal portfolio, not a SaaS platform.

Do not introduce:

- Microservices.
- Kubernetes.
- Separate backend service.
- Redis.
- Message queues.
- Complex event architecture.

unless a real requirement appears.

## Prefer server-side logic

Keep sensitive operations on the server.

## Prefer database-driven content

Content belongs in PostgreSQL.

## Prefer reusable domain modules

Avoid a giant `utils.ts` or giant server-action file.

## Prefer incremental complexity

Start with:

``` text
Next.js
+
Supabase
+
Vercel
```

Add other infrastructure only when needed.

------------------------------------------------------------------------

# 31. Future-Proofing

The architecture should allow future additions without major rewrites:

``` text
Current
Next.js
Supabase
Vercel

Future
├── Newsletter
├── Analytics
├── Comments
├── Scheduled posts
├── Revision history
├── Multiple admins
├── Role-based permissions
├── GitHub integration
└── AI-assisted content management
```

The most important future-proofing decision is keeping domain logic
separated from UI and keeping database access behind feature-level
functions.

------------------------------------------------------------------------

# 32. Final Technical Stack

``` text
Language
└── TypeScript

Frontend
├── React
├── Next.js App Router
└── Tailwind CSS

Backend
└── Next.js Server Components / Server Actions

Database
└── Supabase PostgreSQL

Authentication
└── Supabase Auth

Storage
└── Supabase Storage

Validation
└── Zod

Blog
├── Markdown
├── react-markdown
├── remark-gfm
└── rehype-sanitize
├── embla-carousel-react

Testing
└── Playwright + unit/integration test framework as needed

Source Control
└── GitHub

Hosting
└── Vercel

Domain
└── Hostinger

Infrastructure cost target
└── $0/month initially, excluding the custom domain
```

# 33. Recommended Build Order in One View

``` text
                    ┌──────────────────────┐
                    │ 1. Accounts          │
                    │ GitHub/Vercel/       │
                    │ Supabase/Domain      │
                    └──────────┬───────────┘
                               ↓
                    ┌──────────────────────┐
                    │ 2. Next.js Foundation│
                    │ TS/Tailwind/Layout   │
                    └──────────┬───────────┘
                               ↓
                    ┌──────────────────────┐
                    │ 3. Database          │
                    │ Schema/RLS/Seed      │
                    └──────────┬───────────┘
                               ↓
                    ┌──────────────────────┐
                    │ 4. Public Portfolio  │
                    │ Home/About/Projects  │
                    └──────────┬───────────┘
                               ↓
                    ┌──────────────────────┐
                    │ 5. Authentication    │
                    │ Admin Login/Sessions │
                    └──────────┬───────────┘
                               ↓
                    ┌──────────────────────┐
                    │ 6. Admin CMS         │
                    │ Portfolio CRUD       │
                    └──────────┬───────────┘
                               ↓
                    ┌──────────────────────┐
                    │ 7. Blog CMS          │
                    │ Draft/Preview/Publish│
                    └──────────┬───────────┘
                               ↓
                    ┌──────────────────────┐
                    │ 8. Media + Contact   │
                    └──────────┬───────────┘
                               ↓
                    ┌──────────────────────┐
                    │ 9. SEO/Performance   │
                    │ Security/Testing     │
                    └──────────┬───────────┘
                               ↓
                    ┌──────────────────────┐
                    │ 10. Custom Domain    │
                    │ Production Launch    │
                    └──────────────────────┘
```

The critical strategy is to reach a live, working deployment early, then
add database, authentication, CMS, and production hardening
incrementally.

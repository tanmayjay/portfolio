# Software Engineer Portfolio & Blog Platform — Product Requirements Document

**Document version:** 1.1  
**Status:** Development-ready specification  
**Primary objective:** Build a modern, production-quality personal
portfolio and blog platform with a secure admin panel for managing all
portfolio and content data.

------------------------------------------------------------------------

## 1. Product Overview

The application is a personal website for a software engineer. It will
serve two purposes:

1.  Present professional information to recruiters, clients, and other
    visitors.
2.  Provide a private admin panel through which the owner can manage
    portfolio content and publish blog posts without editing source
    code.

The public website should be fast, responsive, SEO-friendly, accessible,
and visually polished. The admin application should make routine content
management simple.

### Core principle

Content should be stored as structured data in a database rather than
hardcoded into page components.

Example:

``` text
Admin Panel
    ↓
Post / edit / publish content
    ↓
PostgreSQL
    ↓
Next.js
    ↓
Public website
```

------------------------------------------------------------------------

# 2. Goals

## Primary Goals

- Create a professional software-engineer portfolio.
- Provide a secure private admin panel.
- Manage profile, experience, education, skills, projects, services,
  products, certifications, and site configuration.
- Create, edit, draft, publish, unpublish, and delete blog posts.
- Support blog categories and tags.
- Support images for projects and blog posts.
- Provide SEO metadata for portfolio pages and blog posts.
- Provide a crawlable `/cv` page with a downloadable PDF CV.
- Allow navigation, site copy, and theme tokens to be managed without
  redeployment.
- Provide structured data, RSS, related posts, and reading-progress UX
  for the blog.
- Provide a lightweight GitHub contribution/current-building widget in
  v1.
- Provide a keyboard-accessible `Cmd+K` / `Ctrl+K` command palette.
- Deploy using a low-cost/serverless architecture.
- Use a custom domain.
- Provide automatic deployment through GitHub.
- Keep the architecture maintainable and extensible.

## Secondary Goals

- Make the site demonstrate modern full-stack engineering skills.
- Keep content management independent from code deployments.
- Provide good Lighthouse/Core Web Vitals performance.
- Make the admin panel usable from desktop and mobile.
- Leave room for future features such as analytics, comments,
  newsletters, and contact-message management.

------------------------------------------------------------------------

# 3. Non-Goals for Version 1

The following should NOT be built initially:

- Public user registration.
- Social login for visitors.
- Public comments.
- Complex multi-user roles.
- E-commerce.
- Paid subscriptions.
- Newsletter automation.
- Full-featured media library.
- Complex WYSIWYG page builder.
- Multi-language content.
- Native mobile applications.

These can be considered in future versions.

------------------------------------------------------------------------

# 4. Recommended Technology Stack

## Frontend / Application

- Next.js
- React
- TypeScript
- App Router
- Tailwind CSS

## Database

- PostgreSQL
- Supabase as the managed database platform

## Authentication

- Supabase Auth

## File Storage

- Supabase Storage initially
- Cloudflare R2 may be considered later if storage/bandwidth
  requirements grow

## Hosting

- Vercel

## Source Control

- GitHub

## Domain

- Custom domain purchased from Hostinger or another registrar

## Development

- Node.js LTS
- npm
- VS Code or equivalent IDE

------------------------------------------------------------------------

# 5. High-Level Architecture

``` text
                         Internet
                            │
                            ▼
                    ┌────────────────┐
                    │ Custom Domain  │
                    │ example.com    │
                    └───────┬────────┘
                            │
                            ▼
                    ┌────────────────┐
                    │    Vercel      │
                    │    Next.js     │
                    └───────┬────────┘
                            │
             ┌──────────────┼──────────────┐
             │              │              │
             ▼              ▼              ▼
        Public Site     Admin Panel     API/Server
             │              │              │
             └──────────────┼──────────────┘
                            │
                            ▼
                    ┌────────────────┐
                    │    Supabase    │
                    │  PostgreSQL    │
                    │ Auth + Storage │
                    └────────────────┘

GitHub → Vercel → Automatic Deployment
```

------------------------------------------------------------------------

# 6. User Types

## 6.1 Public Visitor

Can:

- View portfolio.
- View experience.
- View education.
- View skills.
- View projects.
- Read published blog posts.
- Search/filter blog content where supported.
- Open external links.
- Submit contact form.

Cannot:

- Access admin panel.
- Create/edit/delete content.
- Access database.
- See drafts.

## 6.2 Administrator / Owner

There will initially be one administrator.

Can:

- Log in securely.
- Manage profile.
- Manage experience.
- Manage education.
- Manage skills.
- Manage projects.
- Manage services.
- Manage products.
- Manage certifications.
- Manage blog posts.
- Manage categories.
- Manage tags.
- Upload images.
- Manage SEO metadata.
- View dashboard statistics.
- Manage contact submissions.

------------------------------------------------------------------------

# 7. Public Website Requirements

## 7.1 Home Page

The home page should contain:

- Name.
- Professional title.
- Short introduction.
- Profile image.
- Primary CTA such as “View My Work”.
- Secondary CTA such as “Read My Blog”.
- Selected skills.
- Featured projects.
- Selected experience.
- Latest blog posts.
- Social links.
- Contact CTA.

The content should be database-driven where appropriate.

|                                                                                                                                                                                                                             |
|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| The home page is a single-page portfolio experience for the main portfolio sections, while dedicated routes remain available for content that benefits from its own crawlable URL.                                          |
| The primary navigation is database-driven. The default navigation includes About, Experience, Services, Products, Blog, and CV, but the administrator can add, remove, rename, reorder, or hide items without a deployment. |
| The CV navigation item points to `/cv`; it is not an in-page anchor.                                                                                                                                                        |

## 7.2 About Page

Should contain:

- Professional biography.
- Profile image.
- Current professional focus.
- Skills/technologies.
- Social links.
- Downloadable resume/CV.
- Optional personal interests.

------------------------------------------------------------------------

## 7.3 Experience Page

Each experience entry should display:

- Company.
- Job title.
- Employment type.
- Location/remote status.
- Start date.
- End date or “Present”.
- Short summary.
- Detailed responsibilities.
- Technologies used.
- Company URL.
- Company logo.

Entries should be ordered chronologically, normally newest first.

------------------------------------------------------------------------

## 7.4 Education Page

Each education entry should support:

- Institution.
- Degree.
- Field of study.
- Start date.
- End date.
- Description.
- Institution URL.
- Logo/image.

------------------------------------------------------------------------

## 7.5 Skills Page

Skills should support categories such as:

- Languages.
- Frontend.
- Backend.
- Frameworks.
- Databases.
- DevOps.
- AI/ML.
- Tools.
- Other.

Each skill may contain:

- Name.
- Category.
- Icon.
- Years of experience (optional).
- Display order.
- Featured flag.

------------------------------------------------------------------------

## 7.6 Projects Page

Each project should support:

- Title.
- Slug.
- Short description.
- Full description.
- Project image.
- Technologies.
- GitHub URL.
- Live URL.
- Start date.
- End date.
- Featured flag.
- Display order.
- Status.

Possible statuses:

- Active.
- Completed.
- Archived.
- In development.

------------------------------------------------------------------------

# 8. Blog Requirements

## 7.7 Services

Services are first-class portfolio content and are database-driven.

Each service supports:

- Title.
- Slug.
- Description.
- Image.
- CTA label.
- CTA link.
- Display order.
- Featured flag.
- Visibility.

Services are primarily presented as home-page cards. A detail route is
optional unless the content requires more depth.

------------------------------------------------------------------------

## 7.8 Products

Products are first-class portfolio content and are database-driven.

Each product supports:

- Title.
- Slug.
- Description.
- Image.
- CTA label.
- CTA link.
- Display order.
- Featured flag.
- Status.

Allowed statuses:

- Beta.
- Live.
- Sunset.

Products should use a lightweight detail experience. The default
implementation is a crawlable `/products/[slug]` page; a modal/detail
panel is acceptable only when the product does not need standalone SEO
content.

------------------------------------------------------------------------

## 8.1 Blog Listing

The blog page should provide:

- Post cards.
- Featured image.
- Title.
- Excerpt.
- Published date.
- Reading time.
- Categories.
- Tags.
- Pagination or load-more behavior.
- Optional search.
- Optional category filtering.
- Latest-post slider on the home page using `embla-carousel-react`.
- RSS feed at `/blog/rss.xml`.

Only published posts should appear publicly.

------------------------------------------------------------------------

## 8.2 Blog Post

Each post should contain:

- Title.
- Slug.
- Excerpt.
- Featured image.
- Content.
- Author.
- Published date.
- Updated date.
- Categories.
- Tags.
- Reading time.
- SEO title.
- SEO description.
- Open Graph image.
- Canonical URL.
- Reading progress indicator.
- Related posts based on shared categories/tags.

Recommended content format:

**Markdown or MDX stored in the database**, rather than raw HTML.

The application must sanitize rendered content and never blindly inject
untrusted HTML.

------------------------------------------------------------------------

## 8.3 Blog Workflow

Admin should be able to:

``` text
Create Draft
     ↓
Edit
     ↓
Preview
     ↓
Publish
     ↓
Edit
     ↓
Update / Unpublish
```

Supported post statuses:

- Draft
- Published
- Archived

Publishing should record `published_at`.

Unpublishing should not delete the post.

------------------------------------------------------------------------

# 9. Admin Panel

## 8.4 CV Page

The CV is a dedicated public route:

``` text
/cv
```

Requirements:

- Server-rendered and crawlable.
- Recruiter-friendly presentation using structured portfolio data.
- Prominent “Download PDF” action.
- Print-friendly action.
- PDF stored in Supabase Storage.
- PDF reference managed through admin/settings rather than hardcoded in
  source.
- Page-level SEO metadata.
- Indexable by default unless explicitly disabled.

------------------------------------------------------------------------

## 9.1 Admin Login

Route:

``` text
/admin/login
```

Requirements:

- Email/password authentication.
- Supabase Auth.
- Protected admin routes.
- Session persistence.
- Logout.
- Password reset.
- No public registration.
- Rate limiting where practical.
- Authorization checks must occur server-side.

The UI must never rely solely on hiding admin links for security.

------------------------------------------------------------------------

# 10. Admin Dashboard

Route:

``` text
/admin
```

Dashboard should display:

- Total projects.
- Published posts.
- Draft posts.
- Total experience entries.
- Contact submissions.
- Recently updated content.
- Quick actions.

Example:

``` text
┌──────────────────────────────────────┐
│ Dashboard                            │
├───────────┬───────────┬──────────────┤
│ Posts     │ Projects  │ Experience   │
│ 24        │ 12        │ 5            │
├───────────┴───────────┴──────────────┤
│ Recent Posts                          │
│ • Building an AI-powered tool        │
│ • Lessons from production             │
│ • My development workflow             │
├──────────────────────────────────────┤
│ [New Post] [New Project] [Experience]│
└──────────────────────────────────────┘
```

------------------------------------------------------------------------

# 11. Admin Content Management

Each content type should support CRUD operations:

``` text
Create
Read
Update
Delete
```

## Required modules

- Profile
- Experience
- Education
- Skills
- Projects
- Certifications
- Blog Posts
- Categories
- Tags
- Media
- Contact Messages
- Site Settings

------------------------------------------------------------------------

# 12. Database Schema

Recommended initial schema:

## profiles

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

## categories

``` text
id
name
slug
description
created_at
updated_at
```

## tags

``` text
id
name
slug
created_at
updated_at
```

## post_categories

``` text
post_id
category_id
```

## post_tags

``` text
post_id
tag_id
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

Possible contact statuses:

- New
- Read
- Replied
- Archived

## site_settings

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

`slug` must be unique.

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

`slug` must be unique.

Allowed `status` values:

``` text
beta
live
sunset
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

`item_type` distinguishes internal routes, in-page anchors, and external
links.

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

Map these values to CSS custom properties. `cta_green` is locked or
constrained to a validated green range.

## cv_settings

Singleton configuration for the public CV:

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

------------------------------------------------------------------------

# 13. Database Security

Supabase Row Level Security (RLS) must be enabled.

Public users should only be able to read data that is explicitly
intended to be public.

Examples:

``` text
Published blog posts → public READ
Draft blog posts      → admin only
Projects              → public READ
Contact messages      → admin only
Profile               → public READ
Admin data            → authenticated/authorized only
```

Never expose the Supabase service-role key to browser/client code.

All privileged operations must execute securely on the server.

------------------------------------------------------------------------

# 14. Content Management UX

The admin interface should prioritize speed and simplicity.

For example, the blog editor should contain:

``` text
┌─────────────────────────────────────────┐
│ New Post                                │
├─────────────────────────────────────────┤
│ Title                                   │
│ [_____________________________________] │
│                                         │
│ Slug                                    │
│ [_____________________________________] │
│                                         │
│ Excerpt                                 │
│ [_____________________________________] │
│                                         │
│ Content                                 │
│ ┌─────────────────────────────────────┐ │
│ │ Markdown / MDX editor               │ │
│ │                                     │ │
│ │                                     │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ Category   Tags                         │
│ [______]   [________________]           │
│                                         │
│ Featured Image                          │
│ [ Upload ]                              │
│                                         │
│ SEO Title                               │
│ [_____________________________________] │
│                                         │
│ SEO Description                         │
│ [_____________________________________] │
│                                         │
│ [Save Draft] [Preview] [Publish]       │
└─────────────────────────────────────────┘
```

------------------------------------------------------------------------

# 15. Media Management

Version 1 should support:

- Uploading a featured image.
- Uploading project images.
- Uploading profile image.
- Uploading resume/CV.
- Image preview.
- Image deletion.

Images should be optimized before delivery where practical.

Allowed image formats:

- WebP
- JPEG
- PNG
- AVIF where supported

Maximum upload sizes should be enforced.

------------------------------------------------------------------------

# 16. SEO Requirements

Every public page should support:

- Unique title.
- Meta description.
- Canonical URL.
- Open Graph metadata.
- Twitter/X card metadata.
- Structured data where appropriate.
- Sitemap.
- Robots.txt.
- Semantic HTML.
- Clean URLs.
- Proper heading hierarchy.

Blog posts should generate `BlogPosting` structured data.

The site should also generate:

- `Person` JSON-LD site-wide.
- `BreadcrumbList` JSON-LD on blog post pages.

The website should have:

``` text
/sitemap.xml
/robots.txt
```

------------------------------------------------------------------------

# 17. Performance Requirements

Target:

- Lighthouse Performance: 90+
- Lighthouse SEO: 95+
- Lighthouse Accessibility: 90+
- Lighthouse Best Practices: 95+

Requirements:

- Optimize images.
- Avoid unnecessary client-side JavaScript.
- Use server components by default.
- Use client components only when interactivity requires them.
- Lazy-load non-critical content.
- Use caching/revalidation appropriately.
- Avoid unnecessary database queries.
- Use pagination for large content collections.

------------------------------------------------------------------------

# 18. Responsive Design

The website must support:

- Mobile phones.
- Tablets.
- Laptops.
- Desktop monitors.

Admin panel should also be usable on mobile, but desktop is the primary
editing experience.

Minimum supported modern browsers:

- Chrome
- Edge
- Firefox
- Safari

------------------------------------------------------------------------

# 19. Accessibility

Requirements:

- Keyboard navigation.
- Visible focus states.
- Semantic HTML.
- Appropriate ARIA only where necessary.
- Sufficient color contrast.
- Alt text for meaningful images.
- Form labels.
- Accessible error messages.
- Screen-reader-friendly navigation.

------------------------------------------------------------------------

# 20. Contact Form

Public route:

``` text
/contact
```

Fields:

- Name
- Email
- Subject
- Message

Requirements:

- Server-side validation.
- Client-side validation for UX.
- Spam protection/rate limiting.
- Store submissions in `contact_messages`.
- Admin can mark messages as read/replied/archived.

Email notifications can be added later.

------------------------------------------------------------------------

# 21. URL Structure

Recommended structure:

``` text
/
 /about
 /experience
 /education
 /skills
 /projects
 /projects/[slug]
 /blog
 /blog/[slug]
 /contact

 /admin
 /admin/login
 /admin/dashboard
 /admin/profile
 /admin/experience
 /admin/education
 /admin/skills
 /admin/projects
 /admin/posts
 /admin/categories
 /admin/tags
 /admin/certifications
 /admin/messages
 /admin/settings
```

------------------------------------------------------------------------

# 22. Error Handling

The application should provide:

- Custom 404 page.
- Custom error page.
- Loading states.
- Empty states.
- Form validation errors.
- Database error handling.
- Authentication error handling.
- Upload error handling.

Never expose database credentials, stack traces, or sensitive
implementation details to users.

------------------------------------------------------------------------

# 23. Environment Variables

Production secrets must not be committed to Git.

Expected variables may include:

``` text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
```

Only variables intended for browser use should have the `NEXT_PUBLIC_`
prefix.

`.env.local` must be included in `.gitignore`.

Vercel production environment variables must be configured through the
Vercel project settings.

------------------------------------------------------------------------

# 24. Deployment

## Development

``` text
Developer
   ↓
Local Next.js
   ↓
GitHub
```

## Production

``` text
GitHub
   ↓
Vercel
   ↓
Production
```

A push to the production branch should trigger automatic deployment.

Pull requests should preferably receive preview deployments.

------------------------------------------------------------------------

# 25. Domain Configuration

The custom domain will be purchased from Hostinger.

Hostinger will act as the domain registrar/DNS provider.

Vercel will host the application.

Example:

``` text
Domain:
example.com

Registrar:
Hostinger

Application:
Vercel

Database:
Supabase
```

No traditional Hostinger web-hosting package is required.

------------------------------------------------------------------------

# 26. Authentication & Authorization Requirements

Version 1 has one administrator.

Requirements:

- No public account creation.
- Admin login required for `/admin`.
- Admin session validation on the server.
- Protected server actions/API routes.
- Logout.
- Password reset.
- Secure cookies/session handling.
- Authorization checks for all write operations.

Future architecture should allow adding roles such as:

``` text
Admin
Editor
```

without requiring a major rewrite.

------------------------------------------------------------------------

# 27. Admin CRUD Requirements

## Profile / Site Configuration

Admin can:

- Manage site name, tagline, social links, header/footer copy.
- Manage navigation labels, targets, order, and visibility.
- Manage theme tokens with CTA-green validation.
- Manage CV page metadata and PDF reference.

## Experience

Admin can:

- Add experience.
- Edit experience.
- Delete experience.
- Mark current employment.
- Reorder entries.

## Services

Admin can:

- Create, edit, delete, feature, show/hide, and reorder services.
- Manage CTA label/link and image.

## Products

Admin can:

- Create, edit, delete, feature, show/hide, and reorder products.
- Manage status as beta/live/sunset.
- Manage CTA label/link and image.

## Projects

Admin can:

- Create project.
- Edit project.
- Delete project.
- Mark featured.
- Change status.
- Reorder projects.

## Skills

Admin can:

- Create skill.
- Edit skill.
- Delete skill.
- Categorize skill.
- Reorder skills.

## Blog

Admin can:

- Create post.
- Save draft.
- Edit.
- Preview.
- Publish.
- Unpublish.
- Archive.
- Delete.
- Add category.
- Add tags.
- Upload featured image.
- Configure SEO metadata.

------------------------------------------------------------------------

# 28. Blog Editor Recommendation

Do not build a rich text editor from scratch.

Preferred options:

1.  Markdown/MDX editor — simplest and developer-friendly.
2.  TipTap — richer editor if a CMS-like experience is desired.
3.  Lexical — another advanced option.

For Version 1, **Markdown/MDX is recommended** because it keeps the
system simple and fits a developer-oriented blog.

------------------------------------------------------------------------

# 29. Caching & Data Fetching

Use Next.js server-side rendering/server components where appropriate.

Recommended behavior:

- Portfolio pages: cache/revalidate.
- Published blog posts: cache/revalidate.
- Admin pages: dynamic/private.
- Draft posts: never publicly cached.
- Mutations: invalidate affected caches after changes.

When a post is published, the public blog should update without
requiring a full application redeployment.

------------------------------------------------------------------------

# 30. Analytics

Version 1 should leave a place for analytics integration.

Possible future options:

- Vercel Analytics.
- Google Analytics.
- Plausible.
- Umami.

Analytics should not be required for the initial MVP.

------------------------------------------------------------------------

# 31. Security Checklist

Before production:

- [ ] RLS enabled on Supabase tables.
- [ ] Service-role key never exposed client-side.
- [ ] Admin routes protected.
- [ ] Server-side authorization implemented.
- [ ] Input validation implemented.
- [ ] Uploaded files validated.
- [ ] File size limits configured.
- [ ] Contact form protected against spam.
- [ ] Secrets excluded from Git.
- [ ] Production environment variables configured.
- [ ] Dependency vulnerabilities reviewed.
- [ ] Error messages do not expose secrets.
- [ ] Draft content cannot be accessed publicly.
- [ ] Database backups/recovery options reviewed.

------------------------------------------------------------------------

# 32. MVP Definition

The MVP is complete when:

### Public

- [ ] Home page works.
- [ ] About page works.
- [ ] Experience page works.
- [ ] Education page works.
- [ ] Skills page works.
- [ ] Projects page works.
- [ ] Services and Products work.
- [ ] CV page works.
- [ ] Blog listing works.
- [ ] Individual blog pages work.
- [ ] Contact form works.
- [ ] Responsive design works.
- [ ] SEO basics work.
- [ ] Person/BlogPosting/BreadcrumbList structured data works.
- [ ] RSS feed works.
- [ ] Latest-post slider, reading progress, and related posts work.
- [ ] GitHub widget works with fallback.
- [ ] Command palette works.

### Admin

- [ ] Admin login works.
- [ ] Dashboard works.
- [ ] Profile CRUD works.
- [ ] Experience CRUD works.
- [ ] Education CRUD works.
- [ ] Skills CRUD works.
- [ ] Projects CRUD works.
- [ ] Services CRUD works.
- [ ] Products CRUD works.
- [ ] Blog CRUD works.
- [ ] Categories work.
- [ ] Tags work.
- [ ] Image upload works.
- [ ] Publish/unpublish works.
- [ ] Contact messages can be managed.
- [ ] Navigation can be managed.
- [ ] Theme tokens can be managed with CTA validation.
- [ ] CV PDF/page settings can be managed.

### Infrastructure

- [ ] GitHub repository configured.
- [ ] Vercel deployment configured.
- [ ] Supabase configured.
- [ ] Production environment variables configured.
- [ ] Custom domain configured.
- [ ] HTTPS enabled.
- [ ] Production security reviewed.

------------------------------------------------------------------------

# 33. Recommended Development Phases

## Phase 1 — Project Setup

- Create GitHub repository.
- Create Next.js application.
- Configure TypeScript.
- Configure Tailwind.
- Configure ESLint.
- Establish folder architecture.
- Deploy initial application to Vercel.

## Phase 2 — Database

- Create Supabase project.
- Create schema.
- Configure migrations.
- Configure RLS.
- Seed initial content.
- Connect Next.js to Supabase.

## Phase 3 — Public Portfolio

- Build global layout.
- Build navigation.
- Build home page.
- Build About.
- Build Experience.
- Build Education.
- Build Skills.
- Build Projects.
- Build Contact.

## Phase 4 — Blog

- Blog listing.
- Post page.
- Categories.
- Tags.
- Search/filtering.
- SEO metadata.
- Sitemap.

## Phase 5 — Authentication

- Supabase Auth.
- Admin login.
- Session management.
- Protected routes.
- Authorization.

## Phase 6 — Admin Panel

- Dashboard.
- Profile management.
- Experience management.
- Education management.
- Skills management.
- Projects management.
- Blog management.
- Categories/tags.
- Media upload.
- Contact messages.

## Phase 7 — Production

- Domain.
- SEO.
- Performance.
- Accessibility.
- Security.
- Error handling.
- Analytics.
- Production testing.

------------------------------------------------------------------------

# 34. Future Features

Potential Version 2 features:

- Newsletter subscriptions.
- Email notifications.
- Blog comments.
- Full media library.
- Content scheduling.
- Revision history.
- Auto-save drafts.
- GitHub project synchronization.
- LinkedIn integration.
- Advanced analytics.
- Search powered by full-text/Postgres search.
- AI-assisted blog writing/editing.
- AI-generated SEO suggestions.
- Multiple administrators.
- Role-based access control.

------------------------------------------------------------------------

# 35. Definition of Done

A feature is considered complete when:

1.  The feature works locally.
2.  TypeScript has no relevant errors.
3.  ESLint passes.
4.  Authentication/authorization is correctly enforced where applicable.
5.  Database access follows RLS/security requirements.
6.  Mobile and desktop layouts are tested.
7.  Loading, empty, success, and error states are handled.
8.  SEO is implemented where relevant.
9.  No secrets are committed.
10. The feature works in the Vercel production environment.

------------------------------------------------------------------------

# 36. Product Priorities

Prioritize in this order:

``` text
1. Security
2. Correctness
3. Maintainability
4. Performance
5. Accessibility
6. SEO
7. Visual polish
8. Nice-to-have features
```

Avoid overengineering the MVP.

The site should remain a personal portfolio rather than becoming an
unnecessarily complex CMS.

------------------------------------------------------------------------

# 37. Final Recommended Architecture

``` text
                     ┌─────────────────────┐
                     │      Hostinger      │
                     │   Custom Domain     │
                     └──────────┬──────────┘
                                │
                                ▼
                     ┌─────────────────────┐
                     │       Vercel        │
                     │                     │
                     │      Next.js        │
                     │       React         │
                     │     TypeScript      │
                     │     Tailwind CSS    │
                     └──────────┬──────────┘
                                │
              ┌─────────────────┼──────────────────┐
              │                 │                  │
              ▼                 ▼                  ▼
        Public Website     Admin Panel       Server Actions
              │                 │                  │
              └─────────────────┼──────────────────┘
                                │
                                ▼
                     ┌─────────────────────┐
                     │      Supabase       │
                     │                     │
                     │    PostgreSQL       │
                     │       Auth          │
                     │      Storage        │
                     └─────────────────────┘
                                ▲
                                │
                     ┌─────────────────────┐
                     │       GitHub        │
                     │   Source Control    │
                     └─────────────────────┘
```

This architecture is intended to provide a low-cost production system
while giving the project enough technical depth to serve as a meaningful
software-engineering portfolio project.

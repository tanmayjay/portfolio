# AGENTS.md

## Project Overview

This repository contains a personal software engineer portfolio and blog built as a single Next.js application.

### Core Stack

* Next.js
* React
* TypeScript
* Tailwind CSS
* Supabase

  * PostgreSQL
  * Authentication
  * Storage
* Vercel
* GitHub

The application contains:

* Public portfolio website
* Blog
* CV
* Services
* Products
* Contact form
* Authenticated admin dashboard
* Dynamic site configuration
* Theme configuration

---

# General Agent Instructions

Before making changes:

1. Inspect the existing implementation before creating new files or abstractions.
2. Follow the existing architecture and patterns unless there is a strong technical reason to change them.
3. Prefer the smallest change that correctly solves the problem.
4. Do not introduce new dependencies unless they provide clear value.
5. Do not rewrite working code unnecessarily.
6. Do not create duplicate utilities, components, hooks, or database helpers.
7. Keep changes scoped to the requested task.
8. Preserve existing functionality unless the requested change explicitly requires modifying it.
9. After making changes, check for TypeScript, linting, formatting, and obvious runtime issues.
10. Never claim a change has been tested if it has not actually been tested.

---

# Architecture

## Application Structure

This is a single Next.js application.

Do not introduce:

* Separate frontend/backend applications
* Microservices
* Redis
* Kubernetes
* Terraform
* Unnecessary API servers
* Unnecessary state-management libraries

Prefer Next.js and Supabase primitives.

## Rendering

Use **React Server Components by default**.

Use Client Components only when the component requires:

* Browser APIs
* React state
* Event handlers
* Interactive UI
* Client-side effects
* Third-party client-side libraries

Do not add `"use client"` to a component unless it is necessary.

Keep client components as small and isolated as practical.

---

# Next.js Conventions

Use the Next.js App Router.

Prefer:

* Server Components
* Server Actions
* Route Handlers where an HTTP endpoint is actually required
* `generateMetadata`
* Static generation where appropriate
* Incremental revalidation for database-backed public content
* `notFound()` for missing resources
* `redirect()` where appropriate

Avoid creating API routes simply to call Supabase from the server.

If a mutation can be implemented cleanly with a Server Action, prefer a Server Action.

---

# TypeScript

TypeScript must use strict type checking.

Avoid:

```ts
any
```

Do not use `any` to bypass a type error.

Prefer:

* Explicit interfaces/types
* Narrow types
* Type guards
* Discriminated unions
* Inferred types where inference is clear

Use `unknown` instead of `any` when the type is genuinely unknown.

Do not duplicate types that can be derived from an existing source of truth.

---

# Formatting

Use **Prettier** as the source of truth for formatting.

## Indentation

Use **2 spaces**.

Do not manually align code with tabs or spaces beyond what Prettier produces.

## General Formatting

* Use semicolons.
* Use single quotes.
* Use trailing commas where supported.
* Keep lines reasonably short.
* Let Prettier handle formatting rather than manually formatting large sections.

Example:

```ts
const profile = await getProfile();

if (!profile) {
  notFound();
}
```

---

# Naming Conventions

## Files

Use descriptive lowercase filenames.

Examples:

```text
profile-form.tsx
blog-card.tsx
structured-data.ts
supabase-server.ts
```

## React Components

Use PascalCase.

```tsx
function BlogCard() {}
function CommandPalette() {}
```

## Functions and Variables

Use camelCase.

```ts
const publishedPosts = [];
const getPublishedPosts = async () => {};
```

## Types

Use PascalCase.

```ts
type BlogPost = {};
interface Project {
}
```

## Constants

Use camelCase unless the constant is a true application-wide compile-time constant where uppercase improves clarity.

---

# React

Prefer functional components.

Avoid unnecessary `useEffect`.

Before adding an effect, determine whether the same result can be achieved with:

* Server Components
* Derived state
* Event handlers
* Server Actions
* URL state
* Existing framework behavior

Avoid unnecessary memoization.

Do not add `useMemo`, `useCallback`, or `memo` without a measurable or clear reason.

---

# Data Access

Supabase is the primary database and backend platform.

Keep database access organized and reusable.

Do not scatter raw Supabase queries throughout UI components.

Prefer dedicated data-access functions such as:

```text
src/lib/
  data/
    posts.ts
    projects.ts
    services.ts
    products.ts
    profile.ts
```

Public data access should be separated from admin mutation logic where practical.

---

# Supabase Security

Security rules must never be bypassed for convenience.

Use Row Level Security (RLS) for database access.

Never expose:

* Supabase service-role keys
* Private credentials
* Admin secrets
* Environment secrets

Never put a service-role key in client-side code.

Use the public Supabase anon/publishable key only where appropriate.

Validate authorization on the server for every admin mutation.

Do not rely on hiding an admin UI element as an authorization mechanism.

---

# Authentication and Admin

The `/admin` area is authenticated.

Every privileged operation must verify the authenticated user on the server.

Do not assume that because a user can reach an admin page they are authorized to perform every operation.

Admin functionality includes:

* Profile
* Experience
* Education
* Skills
* Projects
* Services
* Products
* Blog posts
* Categories
* Tags
* Certifications
* Navigation
* Theme
* Site settings
* CV
* Contact messages

---

# Content Model

First-class content types include:

* Profile
* Experience
* Education
* Skills
* Projects
* Services
* Products
* Blog posts
* Categories
* Tags
* Certifications
* Navigation items
* Site settings
* Theme settings
* CV settings
* Contact messages

## Projects

Projects should support:

* Title
* Slug
* Description
* Image
* CTA label
* CTA URL
* Display order
* Featured status
* Visibility

## Services

Services should mirror the Projects content model:

* Title
* Slug
* Description
* Image
* CTA label
* CTA URL
* Display order
* Featured status
* Visibility

## Products

Products should support:

* Title
* Slug
* Description
* Image
* CTA label
* CTA URL
* Display order
* Featured status
* Status

Product status must be one of:

* `beta`
* `live`
* `sunset`

Products use lightweight detail pages rather than blog-style content pages.

---

# Navigation

Navigation must be data-driven.

Navigation items should support:

* Label
* URL/anchor
* Item type
* Display order
* Visibility
* Open in new tab

Do not hardcode navigation items into the main header when the same configuration can be managed through the admin dashboard.

---

# Theme System

The site uses a dark base with section-specific accent colors.

Use CSS custom properties/design tokens.

Example:

```css
:root {
  --bg-base: #0d1117;
  --accent-about: #58a6ff;
  --accent-experience: #bc8cff;
  --accent-services: #f0883e;
  --accent-products: #ff7b72;
  --accent-blog: #58a6ff;
  --cta-green: #238636;
}
```

Do not create dynamic Tailwind class names from database values.

Bad:

```tsx
<div className={`text-[${accentColor}]`} />
```

Prefer CSS variables:

```tsx
<div style={{ '--section-accent': accentColor } as React.CSSProperties} />
```

The CTA color must remain within the intended green design language.

---

# Blog

Blog posts use Markdown/MDX-style content.

Use:

* `react-markdown`
* `remark-gfm`
* `rehype-sanitize`

Blog content must be sanitized appropriately before rendering.

Blog functionality includes:

* Draft/published workflow
* Categories
* Tags
* Featured posts
* Latest-post slider
* Reading progress
* Related posts
* RSS feed
* SEO metadata
* Structured data

The latest-post slider uses:

```text
embla-carousel-react
```

Keep the carousel client-side while fetching its content on the server.

---

# SEO

Public pages should have appropriate metadata.

Use:

* `generateMetadata`
* Canonical URLs where appropriate
* Open Graph metadata
* Twitter/X metadata where appropriate
* Semantic HTML
* Structured data

Structured data includes:

* `Person` site-wide where appropriate
* `BlogPosting` on blog post pages
* `BreadcrumbList` on blog pages

Do not add structured data that does not accurately represent the page.

---

# CV

The CV has a dedicated:

```text
/cv
```

route.

The CV page should be:

* Server-rendered
* Crawlable
* Recruiter-friendly
* Printable

The downloadable PDF should be stored in Supabase Storage.

Do not commit the production CV PDF into the repository unless explicitly requested.

CV metadata and PDF configuration should be manageable from the admin dashboard.

---

# GitHub Integration

The portfolio may display GitHub activity/current-building information.

Use the public GitHub API where possible.

No GitHub authentication should be required for basic public information.

GitHub data should:

* Be cached/revalidated
* Have a timeout/fallback
* Never block the entire homepage
* Fail gracefully if GitHub is unavailable

Do not expose GitHub credentials to the browser.

---

# Command Palette

The site supports:

```text
Cmd + K
```

on macOS and:

```text
Ctrl + K
```

on Windows/Linux.

The command palette should allow users to navigate to:

* Main sections
* Blog posts
* CV
* Projects
* Services
* Products

Normal navigation must continue to work without the command palette.

---

# Accessibility

Follow WCAG-oriented accessibility practices.

Use:

* Semantic HTML
* Proper heading hierarchy
* Accessible buttons
* Keyboard navigation
* Visible focus states
* Appropriate ARIA attributes where required
* Sufficient contrast
* Descriptive alt text
* Reduced-motion support where appropriate

Do not use ARIA when native HTML semantics already solve the problem.

---

# Performance

Performance is a first-class requirement.

Prefer:

* Server Components
* Optimized images
* Appropriate image dimensions
* Lazy loading where appropriate
* Static generation
* Incremental revalidation
* Small client bundles
* Minimal JavaScript
* Efficient database queries

Do not make the entire page a Client Component just because one component is interactive.

---

# Images and Storage

Images are stored in Supabase Storage.

Database records should store metadata/references rather than binary image data.

Use Next.js image optimization where appropriate.

Do not load unnecessarily large images.

---

# Environment Variables

Never commit secrets.

Use `.env.local` for local development.

Only expose variables to the browser when they are explicitly intended to be public.

Variables prefixed with:

```text
NEXT_PUBLIC_
```

must be considered publicly visible.

Never put secrets in `NEXT_PUBLIC_*` variables.

---

# Error Handling

Handle expected errors explicitly.

Do not silently swallow errors.

Bad:

```ts
try {
  await savePost();
} catch {}
```

Prefer meaningful error handling and user-facing feedback where appropriate.

Do not expose internal database errors, credentials, stack traces, or sensitive implementation details to users.

---

# Database Changes

When changing the database schema:

1. Create an appropriate migration.
2. Update the corresponding TypeScript types.
3. Update data-access functions.
4. Update affected UI/admin forms.
5. Review RLS policies.
6. Consider existing production data.
7. Test the migration where possible.

Do not modify production schema manually when a migration can represent the change.

---

# Dependencies

Before adding a dependency, ask:

1. Does Next.js/React already provide this?
2. Can the functionality be implemented simply without a dependency?
3. Is the dependency actively maintained?
4. Does its bundle/runtime cost make sense?
5. Is it necessary for the requested feature?

Avoid dependency bloat.

---

# UI and Design

The visual direction is:

* Dark
* Modern
* Technical
* Mature
* Minimal
* High contrast
* Multi-accent
* Green reserved for CTAs

Do not introduce random colors or inconsistent visual styles.

Use the existing design tokens.

Prefer reusable components over repeated markup.

Do not create overly generic components that make simple UI harder to understand.

---

# Admin UX

Admin interfaces should prioritize:

* Clear forms
* Predictable CRUD behavior
* Validation
* Useful error messages
* Loading states
* Empty states
* Confirmation for destructive actions
* Reusable form components

Destructive operations should require deliberate user interaction.

---

# Validation

Validate data at appropriate boundaries.

Client-side validation improves UX but is not a security boundary.

Server-side validation is required for trusted mutations.

Do not trust:

* Form input
* Query parameters
* URL parameters
* Client-provided IDs
* Client-provided authorization state

---

# Testing and Verification

Before considering a task complete:

1. Run formatting.
2. Run linting.
3. Run TypeScript checks.
4. Run relevant tests if they exist.
5. Verify affected routes/components.
6. Review the git diff.
7. Check for accidental changes or secrets.

At minimum, use the project's configured commands rather than inventing replacement commands.

---

# Git

Keep commits focused.

Prefer conventional commit-style messages when appropriate:

```text
feat: add products management
fix: prevent duplicate blog slugs
refactor: extract post data access
docs: update setup instructions
chore: update dependencies
```

Do not commit:

* `.env.local`
* Secrets
* API keys
* Service-role keys
* Temporary debug files
* Build artifacts
* Large generated files unless explicitly required

---

# Agent Behavior

When implementing a task:

### Step 1 — Understand

Inspect the relevant files and existing patterns.

### Step 2 — Plan

Identify:

* Files that need modification
* New files required
* Database changes
* Security implications
* Dependencies required

### Step 3 — Implement

Make the smallest coherent change.

### Step 4 — Verify

Run appropriate checks.

### Step 5 — Review

Inspect the final diff and confirm:

* No unrelated changes
* No secrets
* No duplicated logic
* No unnecessary dependencies
* No broken existing behavior

---

# Do Not

Do not:

* Rewrite the application architecture without explicit approval.
* Introduce unnecessary backend services.
* Add Redux or another global state library without a concrete requirement.
* Convert Server Components to Client Components unnecessarily.
* Disable TypeScript strictness.
* Disable ESLint rules merely to make code pass.
* Use `any` to silence errors.
* Hardcode database-managed navigation.
* Hardcode database-managed theme values.
* Put secrets in client code.
* Bypass Supabase RLS for convenience.
* Add arbitrary Tailwind colors when design tokens exist.
* Add dependencies for trivial functionality.
* Commit generated build output.
* Claim tests passed without running them.

---

# Definition of Done

A feature is considered complete when:

* The requested functionality works.
* Existing functionality remains intact.
* TypeScript passes.
* ESLint passes.
* Formatting is consistent.
* Database changes have appropriate migrations.
* RLS/security has been considered.
* Public pages remain performant and accessible.
* SEO requirements are preserved where applicable.
* No secrets or sensitive configuration are committed.
* The implementation follows the existing architecture.
* The final diff contains only relevant changes.


<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

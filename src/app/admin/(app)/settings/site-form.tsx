'use client';

import { useActionState, useState } from 'react';

import { Button } from '@/components/ui/button';
import { ImageUploader } from '@/components/admin/image-uploader';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { TITLE_FONTS, TITLE_FONT_KEYS, isTitleFontKey } from '@/lib/brand/title-fonts';
import type { Tables } from '@/types/database';

import { TerminalCommandsEditor, type TerminalCommandRow } from './terminal-commands-editor';

type Site = Tables<'site_settings'>;
type State = { error: string | null };

function Field({
  id,
  label,
  children,
  hint,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-[12px] font-medium text-text-muted">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-[11.5px] leading-5 text-text-faint">{hint}</p>}
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-bg-card p-5 sm:p-6">
      <h2 className="font-display text-[15px] text-text">{title}</h2>
      {description && <p className="mt-1 text-[12.5px] text-text-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function SiteForm({
  site,
  action,
  securitySection,
}: {
  site?: Site | null;
  action: (prevState: State, formData: FormData) => Promise<State>;
  securitySection?: React.ReactNode;
}) {
  const [state, formAction, isPending] = useActionState(action, {
    error: null,
  });
  // Single source of truth for the pending cover. Controlled state survives
  // re-renders, unlike the previous hidden-input + querySelector sync which
  // could silently revert to the old URL before save.
  const [coverPath, setCoverPath] = useState<string | null>(site?.cover_image_storage_path ?? null);
  const [coverUrl, setCoverUrl] = useState(site?.cover_image_url ?? '');

  const [titleFontKey, setTitleFontKey] = useState(
    site?.header_title_font && isTitleFontKey(site.header_title_font)
      ? site.header_title_font
      : 'signature',
  );
  const [namePreview, setNamePreview] = useState(site?.site_name ?? '');

  // Coerce the stored JSONB into editor rows; anything malformed is ignored.
  const terminalDefaults: TerminalCommandRow[] = (() => {
    const list: unknown = site?.terminal_commands;
    if (!Array.isArray(list)) return [];
    return list
      .filter(
        (r): r is { cmd: unknown; out: unknown } =>
          !!r && typeof r === 'object' && 'cmd' in r && 'out' in r,
      )
      .map((r) => ({
        cmd: typeof r.cmd === 'string' ? r.cmd : '',
        out: typeof r.out === 'string' ? r.out : '',
      }))
      .filter((r) => r.cmd.trim() && r.out.trim())
      .slice(0, 8);
  })();

  return (
    <div className="mt-6 space-y-5">
      <form id="site-settings-form" action={formAction} className="space-y-5">
        <input type="hidden" name="cover_image_storage_path" value={coverPath ?? ''} readOnly />
        <Section
          title="Brand"
          description="Site name appears in the admin sidebar, SEO titles and the browser tab. Logo and brand style control the public header."
        >
          <div className="grid gap-4 lg:grid-cols-2">
            <Field id="site_name" label="Site name *">
              <Input
                id="site_name"
                name="site_name"
                required
                defaultValue={site?.site_name ?? ''}
                placeholder="Tanmay Kirtania"
                onChange={(e) => setNamePreview(e.target.value)}
              />
            </Field>
            <Field
              id="site_description"
              label="Site description"
              hint="One-liner used as the metadata fallback."
            >
              <Input
                id="site_description"
                name="site_description"
                defaultValue={site?.site_description ?? ''}
                placeholder="Software Engineer — Backend & Infrastructure"
              />
            </Field>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Field
              id="logo_url"
              label="Logo URL"
              hint="Full URL or site path (e.g. /logo.svg). Used when the header brand shows the logo."
            >
              <Input
                id="logo_url"
                name="logo_url"
                defaultValue={site?.logo_url ?? ''}
                placeholder="/logo.svg"
              />
            </Field>
            <Field id="header_brand_mode" label="Header brand style">
              <Select
                id="header_brand_mode"
                name="header_brand_mode"
                defaultValue={site?.header_brand_mode ?? 'name'}
              >
                <option value="name">Name only</option>
                <option value="logo">Logo only</option>
                <option value="both">Logo + name</option>
              </Select>
            </Field>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Field
              id="header_title_font"
              label="Title font"
              hint="Typeface for the site name in the public header."
            >
              <Select
                id="header_title_font"
                name="header_title_font"
                value={titleFontKey}
                onChange={(e) => {
                  if (isTitleFontKey(e.target.value)) setTitleFontKey(e.target.value);
                }}
              >
                {TITLE_FONT_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {TITLE_FONTS[key].label}
                  </option>
                ))}
              </Select>
            </Field>
            <div>
              <span className="mb-1.5 block text-[12px] font-medium text-text-muted">Preview</span>
              <div className="flex h-10 items-center overflow-hidden rounded-md border border-border bg-bg-raised px-3">
                <span
                  className={`${TITLE_FONTS[titleFontKey].className} truncate text-[22px] leading-none text-text`}
                >
                  {namePreview.trim() || 'Tanmay Kirtania'}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Field
              id="cover_image_url"
              label="Cover image URL"
              hint="Homepage hero image, shown on the right and blended into the background. A fresh upload overwrites this on save."
            >
              <Input
                id="cover_image_url"
                name="cover_image_url"
                type="url"
                value={coverUrl}
                onChange={(e) => {
                  // A manually typed URL no longer corresponds to the stored
                  // object, so drop the storage path to avoid a mismatch.
                  setCoverUrl(e.target.value);
                  setCoverPath(null);
                }}
                placeholder="https://…/cover.jpg"
              />
              {coverPath && (
                <p className="mt-1.5 font-mono text-[11px] text-text-faint">Stored: {coverPath}</p>
              )}
            </Field>
            <Field id="show_cover" label="Show cover on homepage">
              <label className="flex items-center gap-2 text-[13px] text-text">
                <input
                  type="checkbox"
                  id="show_cover"
                  name="show_cover"
                  defaultChecked={site?.show_cover ?? true}
                  className="h-4 w-4 rounded border-border bg-bg-raised text-green focus:ring-green"
                />
                Show cover image in hero (uncheck to let the left content fill the row)
              </label>
            </Field>
          </div>
        </Section>

        <Section
          title="SEO defaults"
          description="Used when a page or post does not define its own SEO fields."
        >
          <div className="grid gap-4 lg:grid-cols-2">
            <Field id="default_seo_title" label="Default SEO title">
              <Input
                id="default_seo_title"
                name="default_seo_title"
                defaultValue={site?.default_seo_title ?? ''}
                placeholder="Tanmay Kirtania — Software Engineer"
              />
            </Field>
            <Field id="default_seo_description" label="Default SEO description">
              <Textarea
                id="default_seo_description"
                name="default_seo_description"
                rows={2}
                defaultValue={site?.default_seo_description ?? ''}
                placeholder="Staff Software Engineer specializing in WordPress plugin architecture…"
              />
            </Field>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Field
              id="default_og_image_url"
              label="Default OG image URL"
              hint="1200×630 recommended for link previews."
            >
              <Input
                id="default_og_image_url"
                name="default_og_image_url"
                type="url"
                defaultValue={site?.default_og_image_url ?? ''}
                placeholder="https://…/og.jpg"
              />
            </Field>
            <Field
              id="favicon_url"
              label="Favicon URL"
              hint="SVG or 32×32 PNG in Supabase Storage or /public."
            >
              <Input
                id="favicon_url"
                name="favicon_url"
                type="url"
                defaultValue={site?.favicon_url ?? ''}
                placeholder="https://…/favicon.svg"
              />
            </Field>
          </div>
        </Section>

        <Section
          title="Hero quotes"
          description="Rotating lines under the homepage headline. One per line, up to 10. Leave empty to use the built-in defaults."
        >
          <Field
            id="hero_quotes"
            label="Quotes"
            hint="Each line rotates every ~5s in the hero. First line shown is always your profile headline."
          >
            <Textarea
              id="hero_quotes"
              name="hero_quotes"
              rows={4}
              defaultValue={(site?.hero_quotes ?? []).join('\n')}
              placeholder={
                'I ship the fix, then write about what I got wrong first.\nSix years turning 3am pages into better architecture.'
              }
            />
          </Field>
        </Section>

        <Section
          title="Terminal"
          description="Animated typing block above the homepage headline. Leave commands empty to use the built-in defaults."
        >
          <div className="grid gap-4 lg:grid-cols-2">
            <Field
              id="terminal_user"
              label="Terminal user"
              hint="Prompt renders as user:~$ — e.g. tanmay@dev."
            >
              <Input
                id="terminal_user"
                name="terminal_user"
                defaultValue={site?.terminal_user ?? ''}
                placeholder="tanmay@dev"
                maxLength={60}
              />
            </Field>
            <Field id="show_terminal" label="Show terminal on homepage">
              <label className="flex items-center gap-2 text-[13px] text-text">
                <input
                  type="checkbox"
                  id="show_terminal"
                  name="show_terminal"
                  defaultChecked={site?.show_terminal ?? true}
                  className="h-4 w-4 rounded border-border bg-bg-raised text-green focus:ring-green"
                />
                Show the animated command block in the hero
              </label>
            </Field>
          </div>
          <div className="mt-4">
            <span className="mb-1.5 block text-[12px] font-medium text-text-muted">Commands</span>
            <TerminalCommandsEditor defaultValue={terminalDefaults} />
            <p className="mt-1 text-[11.5px] leading-5 text-text-faint">
              Up to 8. Each plays for a few seconds: typed command, then output.
            </p>
          </div>
        </Section>

        {state.error && (
          <p
            role="alert"
            className="rounded-lg border border-[#e0a458]/40 bg-[#e0a458]/10 px-4 py-3 text-sm text-[#e0a458]"
          >
            {state.error}
          </p>
        )}
      </form>

      {/* Outside the form: ImageUploader renders its own <form>, and nested forms never submit. */}
      <Section
        title="Cover upload"
        description="Drag & drop or browse to upload to the avatars bucket (cover/ prefix, max 3 MB). It auto-uploads, then hit Save site settings to persist it."
      >
        <ImageUploader
          bucket="avatars"
          pathPrefix="cover"
          currentUrl={coverUrl || null}
          currentPath={coverPath}
          onUploaded={(r) => {
            setCoverPath(r.path);
            if (r.publicUrl) setCoverUrl(r.publicUrl);
          }}
        />
      </Section>

      {securitySection}

      <div className="sticky bottom-4 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-[#0e0e11]/95 p-4 backdrop-blur">
        <Button type="submit" form="site-settings-form" disabled={isPending}>
          {isPending ? 'Saving…' : 'Save site settings'}
        </Button>
        <span className="text-[12px] text-text-faint">
          Singleton — revalidates the homepage and metadata instantly.
        </span>
      </div>
    </div>
  );
}

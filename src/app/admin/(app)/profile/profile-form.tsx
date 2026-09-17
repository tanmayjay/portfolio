'use client';

import { useActionState, useState } from 'react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import { ImageUploader } from '@/components/admin/image-uploader';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Profile } from '@/lib/data/profile';
import type { FormErrorState } from '@/lib/validation/form-error';

type State = FormErrorState;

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

const SOCIALS: { id: string; label: string; placeholder: string }[] = [
  { id: 'github_url', label: 'GitHub', placeholder: 'https://github.com/…' },
  {
    id: 'linkedin_url',
    label: 'LinkedIn',
    placeholder: 'https://linkedin.com/in/…',
  },
  { id: 'twitter_url', label: 'X (Twitter)', placeholder: 'https://x.com/…' },
  {
    id: 'facebook_url',
    label: 'Facebook',
    placeholder: 'https://facebook.com/…',
  },
  {
    id: 'instagram_url',
    label: 'Instagram',
    placeholder: 'https://instagram.com/…',
  },
  {
    id: 'youtube_url',
    label: 'YouTube',
    placeholder: 'https://youtube.com/@…',
  },
  {
    id: 'wordpress_url',
    label: 'WordPress',
    placeholder: 'https://profiles.wordpress.org/…',
  },
  { id: 'medium_url', label: 'Medium', placeholder: 'https://medium.com/@…' },
  { id: 'devto_url', label: 'Dev.to', placeholder: 'https://dev.to/…' },
  {
    id: 'stackoverflow_url',
    label: 'Stack Overflow',
    placeholder: 'https://stackoverflow.com/users/…',
  },
  {
    id: 'dribbble_url',
    label: 'Dribbble',
    placeholder: 'https://dribbble.com/…',
  },
  {
    id: 'upwork_url',
    label: 'Upwork',
    placeholder: 'https://upwork.com/freelancers/…',
  },
  {
    id: 'freelancer_url',
    label: 'Freelancer',
    placeholder: 'https://freelancer.com/u/…',
  },
  { id: 'fiverr_url', label: 'Fiverr', placeholder: 'https://fiverr.com/…' },
  { id: 'website_url', label: 'Website', placeholder: 'https://…' },
  { id: 'taplink_url', label: 'Taplink', placeholder: 'https://taplink.cc/…' },
  {
    id: 'buymeacoffee_url',
    label: 'Buy Me a Coffee',
    placeholder: 'https://buymeacoffee.com/…',
  },
  { id: 'patreon_url', label: 'Patreon', placeholder: 'https://patreon.com/…' },
  {
    id: 'github_sponsors_url',
    label: 'GitHub Sponsors',
    placeholder: 'https://github.com/sponsors/…',
  },
];

const FIELD_LABELS: Record<string, string> = {
  name: 'Name',
  nickname: 'Nickname',
  display_name: 'Display name',
  headline: 'Headline',
  location: 'Location',
  short_bio: 'Short bio',
  about_heading: 'About heading',
  bio: 'Bio',
  email: 'Email',
  phone: 'Phone',
  profile_image_url: 'Image URL',
  profile_image_storage_path: 'Image URL',
  qr_image_url: 'QR image URL',
  qr_image_storage_path: 'QR image URL',
  contact_widget_enabled: 'Show contact links widget',
  qr_enabled: 'Show QR publicly',
  ...Object.fromEntries(SOCIALS.map((s) => [s.id, s.label])),
};

export function ProfileForm({
  profile,
  action,
}: {
  profile?: Profile | null;
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [state, formAction, isPending] = useActionState(action, {
    error: null,
  });
  const [uploaded, setUploaded] = useState<{
    path: string;
    publicUrl: string | null;
  } | null>(null);
  const [qrUploaded, setQrUploaded] = useState<{
    path: string;
    publicUrl: string | null;
  } | null>(null);

  const storedPath =
    (profile as { profile_image_storage_path?: string | null } | null)
      ?.profile_image_storage_path ?? null;
  const effectiveImageUrl = uploaded?.publicUrl ?? profile?.profile_image_url ?? null;
  const storedQrPath =
    (profile as { qr_image_storage_path?: string | null } | null)?.qr_image_storage_path ?? null;
  const effectiveQrUrl = qrUploaded?.publicUrl ?? profile?.qr_image_url ?? null;

  const getDefault = (key: string) => {
    const p = profile as Record<string, string | null | undefined> | null | undefined;
    return p?.[key] ?? '';
  };

  return (
    <div className="mt-6">
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <form action={formAction} className="min-w-0 space-y-5">
          <input
            type="hidden"
            name="profile_image_storage_path"
            value={uploaded?.path ?? storedPath ?? ''}
            readOnly
          />
          {/* Keep the uploaded public URL in sync so save persists it even if the URL field is untouched. */}
          <input
            type="hidden"
            name="profile_image_url"
            value={uploaded?.publicUrl ?? getDefault('profile_image_url')}
            readOnly
          />
          <input
            type="hidden"
            name="qr_image_storage_path"
            value={qrUploaded?.path ?? storedQrPath ?? ''}
            readOnly
          />
          <input
            type="hidden"
            name="qr_image_url"
            value={qrUploaded?.publicUrl ?? getDefault('qr_image_url')}
            readOnly
          />

          <Section
            title="Identity"
            description="How your name and headline appear across the site."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="name" label="Name *">
                <Input
                  id="name"
                  name="name"
                  required
                  defaultValue={getDefault('name')}
                  placeholder="Tanmay Kirtania"
                />
              </Field>
              <Field
                id="nickname"
                label="Nickname"
                hint="Friendly name shown alongside the full name — e.g. Jay. Leave blank to hide."
              >
                <Input
                  id="nickname"
                  name="nickname"
                  defaultValue={getDefault('nickname')}
                  placeholder="Jay"
                />
              </Field>
              <Field
                id="display_name"
                label="Display name"
                hint="Shown in the admin topbar instead of your login email. Leave blank to keep the email."
              >
                <Input
                  id="display_name"
                  name="display_name"
                  defaultValue={getDefault('display_name')}
                  placeholder="Jay"
                />
              </Field>
            </div>
            <div className="mt-4">
              <Field id="headline" label="Headline">
                <Input
                  id="headline"
                  name="headline"
                  defaultValue={getDefault('headline')}
                  placeholder="Senior Software Engineer — WordPress & WooCommerce"
                />
              </Field>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field id="location" label="Location">
                <Input
                  id="location"
                  name="location"
                  defaultValue={getDefault('location')}
                  placeholder="City, Country"
                />
              </Field>
              <Field id="short_bio" label="Short bio">
                <Input
                  id="short_bio"
                  name="short_bio"
                  defaultValue={getDefault('short_bio')}
                  placeholder="One-liner for the hero section"
                />
              </Field>
            </div>
            <div className="mt-4">
              <Field
                id="about_heading"
                label="About heading"
                hint="Homepage About section title. Empty falls back to the default."
              >
                <Input
                  id="about_heading"
                  name="about_heading"
                  defaultValue={getDefault('about_heading')}
                  placeholder="Backend-leaning, but I ship the whole stack."
                />
              </Field>
            </div>
            <div className="mt-4">
              <Field
                id="bio"
                label="Bio"
                hint="Shown on the homepage About section. Markdown is not rendered here."
              >
                <Textarea
                  id="bio"
                  name="bio"
                  rows={5}
                  defaultValue={getDefault('bio')}
                  placeholder="Backend-leaning, but I ship the whole stack…"
                />
              </Field>
            </div>
          </Section>

          <Section
            title="Contact"
            description="Email appears on the homepage and contact page. Phone is stored for your reference and never displayed publicly."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="email" label="Email">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  defaultValue={getDefault('email')}
                  placeholder="you@example.com"
                />
              </Field>
              <Field id="phone" label="Phone">
                <Input
                  id="phone"
                  name="phone"
                  defaultValue={getDefault('phone')}
                  placeholder="+1 …"
                />
              </Field>
            </div>
          </Section>

          <Section
            title="Profile photo"
            description="Upload a square image, or paste an image URL. Upload takes precedence once saved."
          >
            <div className="flex flex-wrap items-center gap-4">
              {effectiveImageUrl ? (
                <Image
                  src={effectiveImageUrl}
                  alt="Profile photo"
                  width={96}
                  height={96}
                  className="h-24 w-24 rounded-xl border border-border object-cover"
                  unoptimized
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-xl border border-dashed border-border font-display text-[28px] text-text-faint">
                  {(getDefault('name').charAt(0) || 'T').toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <Field id="profile_image_url_visible" label="Image URL">
                  <Input
                    id="profile_image_url_visible"
                    type="url"
                    defaultValue={getDefault('profile_image_url')}
                    placeholder="https://…/avatar.jpg"
                    onChange={(e) => {
                      // Keep hidden input in sync when no fresh upload exists.
                      const hidden = document.querySelector<HTMLInputElement>(
                        'input[name="profile_image_url"]',
                      );
                      if (hidden && !uploaded) hidden.value = e.target.value;
                    }}
                  />
                </Field>
                {uploaded && (
                  <p className="mt-1.5 font-mono text-[11px] text-green">
                    New upload ready: {uploaded.path}
                  </p>
                )}
                {storedPath && !uploaded && (
                  <p className="mt-1.5 font-mono text-[11px] text-text-faint">
                    Stored: {storedPath}
                  </p>
                )}
              </div>
            </div>
          </Section>

          <Section
            title="Socials & links"
            description="Only filled fields appear across the site. Taplink shows only in the contact links widget and on the contact page — never in the footer or hero."
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SOCIALS.map((s) => (
                <Field key={s.id} id={s.id} label={s.label}>
                  <Input
                    id={s.id}
                    name={s.id}
                    type="url"
                    defaultValue={getDefault(s.id)}
                    placeholder={s.placeholder}
                  />
                </Field>
              ))}
            </div>
          </Section>

          <Section
            title="Contact links widget & visiting-card QR"
            description="The floating widget renders your own visiting card — photo, email and social links from the data above. It never appears in the footer or hero."
          >
            <div className="grid gap-4">
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="contact_widget_enabled"
                  name="contact_widget_enabled"
                  defaultChecked={
                    (profile as { contact_widget_enabled?: boolean | null } | null)
                      ?.contact_widget_enabled ?? false
                  }
                  className="mt-1 h-4 w-4 cursor-pointer"
                />
                <label
                  htmlFor="contact_widget_enabled"
                  className="cursor-pointer text-sm text-text-muted"
                >
                  Show contact links widget
                  <span className="mt-0.5 block text-[12px] text-text-faint">
                    When off, the floating button is never rendered.
                  </span>
                </label>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              {effectiveQrUrl ? (
                <Image
                  src={effectiveQrUrl}
                  alt="Visiting-card QR code"
                  width={96}
                  height={96}
                  className="h-24 w-24 rounded-xl border border-border object-cover"
                  unoptimized
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-xl border border-dashed border-border font-mono text-[11px] text-text-faint">
                  QR
                </div>
              )}
              <div className="min-w-0 flex-1">
                <Field
                  id="qr_image_url_visible"
                  label="QR image URL"
                  hint="Shown on /contact and /cv with a “Scan to save contact” caption."
                >
                  <Input
                    id="qr_image_url_visible"
                    type="url"
                    defaultValue={getDefault('qr_image_url')}
                    placeholder="https://…/qr.png"
                    onChange={(e) => {
                      const hidden = document.querySelector<HTMLInputElement>(
                        'input[name="qr_image_url"]',
                      );
                      if (hidden && !qrUploaded) hidden.value = e.target.value;
                    }}
                  />
                </Field>
                {qrUploaded && (
                  <p className="mt-1.5 font-mono text-[11px] text-green">
                    New upload ready: {qrUploaded.path}
                  </p>
                )}
                {storedQrPath && !qrUploaded && (
                  <p className="mt-1.5 font-mono text-[11px] text-text-faint">
                    Stored: {storedQrPath}
                  </p>
                )}
              </div>
            </div>
            <div className="mt-4 flex items-start gap-2">
              <input
                type="checkbox"
                id="qr_enabled"
                name="qr_enabled"
                defaultChecked={
                  (profile as { qr_enabled?: boolean | null } | null)?.qr_enabled ?? false
                }
                className="mt-1 h-4 w-4 cursor-pointer"
              />
              <label htmlFor="qr_enabled" className="cursor-pointer text-sm text-text-muted">
                Show QR publicly
                <span className="mt-0.5 block text-[12px] text-text-faint">
                  When off, the QR renders nowhere — homepage, /contact and /cv all skip it.
                </span>
              </label>
            </div>
            {/* QR uploader lives in the aside (outside this form): ImageUploader
                renders its own <form> and nested forms break submission. */}
          </Section>

          <FormErrorDialog error={state.error} issues={state.issues} fieldLabels={FIELD_LABELS} />

          <div className="sticky bottom-4 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-[#0e0e11]/95 p-4 backdrop-blur">
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Saving…' : 'Save profile'}
            </Button>
            <span className="text-[12px] text-text-faint">
              Singleton — updates the homepage, footer and /cv instantly.
            </span>
          </div>
        </form>

        <aside className="space-y-4 xl:sticky xl:top-[92px]">
          <div className="rounded-xl border border-border bg-bg-card p-5">
            <h2 className="font-display text-[15px] text-text">Upload photo</h2>
            <p className="mt-1 text-[12.5px] leading-5 text-text-muted">
              Uploads to the <span className="font-mono text-text-faint">avatars</span> bucket.
              After upload, hit Save profile to persist it.
            </p>
            <div className="mt-4">
              <ImageUploader
                bucket="avatars"
                pathPrefix="profile"
                currentUrl={profile?.profile_image_url}
                currentPath={storedPath}
                onUploaded={(r) => setUploaded(r)}
              />
            </div>
          </div>
          <div className="rounded-xl border border-border bg-bg-card p-5">
            <h2 className="font-display text-[15px] text-text">Upload QR</h2>
            <p className="mt-1 text-[12.5px] leading-5 text-text-muted">
              Uploads to the <span className="font-mono text-text-faint">avatars</span> bucket under{' '}
              <span className="font-mono text-text-faint">qr/</span>. After upload, hit Save profile
              to persist it.
            </p>
            <div className="mt-4">
              <ImageUploader
                bucket="avatars"
                pathPrefix="qr"
                currentUrl={profile?.qr_image_url}
                currentPath={storedQrPath}
                onUploaded={(r) => setQrUploaded(r)}
              />
            </div>
          </div>
          <div className="rounded-xl border border-border bg-bg-card p-5 text-[12.5px] leading-6 text-text-muted">
            <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-text-faint">
              Tips
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Use a 1:1 image, at least 512×512.</li>
              <li>Prefer WebP or AVIF for smaller files.</li>
              <li>URL field still works if you host elsewhere.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

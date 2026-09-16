import type { Metadata } from 'next';

import { Container } from '@/components/layout/container';
import { ContactQr } from '@/components/public/contact-qr';
import { getProfile } from '@/lib/data/profile';
import { getServiceBySlug } from '@/lib/data/services';

import { ContactForm } from './contact-form';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch — consulting, collaborations, or just a hello.',
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service: serviceSlug } = await searchParams;
  const profile = await getProfile();
  // Service CTA deep-link: /contact?service=<slug> prefills subject + body.
  let prefill: { subject: string; message: string } | null = null;
  if (serviceSlug?.trim()) {
    const service = await getServiceBySlug(serviceSlug.trim());
    if (service) {
      prefill = {
        subject: `Enquiry: ${service.title}`,
        message: `Hi Tanmay,\n\nI'm interested in your "${service.title}" service. `,
      };
    }
  }
  const email = profile?.email?.trim() || 'jktanmay@gmail.com';
  const socials = [
    { label: 'GitHub', href: profile?.github_url },
    { label: 'LinkedIn', href: profile?.linkedin_url },
    { label: 'X / Twitter', href: profile?.twitter_url },
    { label: 'Facebook', href: profile?.facebook_url },
    { label: 'Instagram', href: profile?.instagram_url },
    { label: 'YouTube', href: profile?.youtube_url },
    { label: 'WordPress', href: profile?.wordpress_url },
    { label: 'Medium', href: profile?.medium_url },
    { label: 'Dev.to', href: profile?.devto_url },
    { label: 'Stack Overflow', href: profile?.stackoverflow_url },
    { label: 'Dribbble', href: profile?.dribbble_url },
    { label: 'Website', href: profile?.website_url },
  ].filter((s): s is { label: string; href: string } => !!s.href?.trim());

  return (
    <Container className="py-16">
      <div className="text-[13px] text-text-faint">Contact</div>
      <h1 className="mt-2 font-display text-[32px] text-text">Get in touch</h1>
      <p className="mt-3 max-w-md text-text-muted">
        I take on a small number of consulting engagements each quarter. Drop a note and I&apos;ll
        get back within a day or two.
      </p>
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)]">
        <div className="rounded-[10px] border border-border bg-bg-card p-6">
          <ContactForm initialSubject={prefill?.subject} initialMessage={prefill?.message} />
          <p className="mt-4 text-xs text-text-faint">
            Or email directly at{' '}
            <a
              href={`mailto:${email}`}
              className="text-text underline decoration-border hover:text-text-muted"
            >
              {email}
            </a>
            .
          </p>
        </div>

        <aside className="flex flex-col gap-6">
          <div className="rounded-[10px] border border-border bg-bg-card p-6">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green" />
              </span>
              <h2 className="font-display text-[15px] text-text">Currently available</h2>
            </div>
            <p className="mt-2 text-sm leading-6 text-text-muted">
              Open to consulting, collaborations, and interesting conversations. Best first contact
              is the form — it lands straight in my inbox.
            </p>
            <dl className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-faint">
                  Email
                </dt>
                <dd>
                  <a href={`mailto:${email}`} className="text-text-dim hover:text-text">
                    {email}
                  </a>
                </dd>
              </div>
              {profile?.location?.trim() && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-faint">
                    Based in
                  </dt>
                  <dd className="text-text-dim">{profile.location}</dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-4">
                <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-faint">
                  Replies in
                </dt>
                <dd className="text-text-dim">a day or two</dd>
              </div>
            </dl>
          </div>

          {socials.length > 0 && (
            <div className="rounded-[10px] border border-border bg-bg-card p-6">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-faint">
                Elsewhere
              </h2>
              <ul className="mt-3 space-y-1">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between rounded-md px-2 py-2 text-sm text-text-dim transition-colors hover:bg-bg-raised hover:text-text"
                    >
                      {s.label}
                      <span
                        aria-hidden
                        className="text-text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-text-muted"
                      >
                        ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {profile?.qr_enabled === true && profile?.qr_image_url?.trim() && (
            <div className="rounded-[10px] border border-border bg-bg-card p-6">
              <ContactQr src={profile.qr_image_url} />
            </div>
          )}

          <div className="rounded-[10px] border border-border bg-[#0e0e11] p-6 font-mono text-[12.5px] leading-6">
            <div className="text-text-faint">$ what happens next?</div>
            <div className="mt-2 text-text-dim">
              <div>
                <span className="text-green">1.</span> you send a note
              </div>
              <div>
                <span className="text-green">2.</span> i reply within 48h
              </div>
              <div>
                <span className="text-green">3.</span> we build something good
              </div>
            </div>
          </div>
        </aside>
      </div>
    </Container>
  );
}

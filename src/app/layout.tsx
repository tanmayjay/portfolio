import type { Metadata } from 'next';
import { Fraunces, Inter, JetBrains_Mono } from 'next/font/google';

import { Analytics } from '@vercel/analytics/next';

import './globals.css';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { StickyHeader } from '@/components/layout/sticky-header';
import { HideOnAdmin } from '@/components/layout/hide-on-admin';
import { BackToTop } from '@/components/public/back-to-top';
import { CommandPalette } from '@/components/public/command-palette';
import { ContactWidget } from '@/components/public/contact-widget';
import { HashScroll } from '@/components/public/hash-scroll';
import { createStaticClient } from '@/lib/supabase/static';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const fbAppId = process.env.NEXT_PUBLIC_FB_APP_ID?.trim() || undefined;
  // Headshot (default OG) stays primary so previews look as today;
  // the cover attaches as a fallback og:image. Duplicates collapsed.
  const ogImages = (primary: string | null | undefined, fallback: string | null | undefined) => {
    const seen = new Set<string>();
    const list: { url: string; width: number; height: number; alt: string }[] = [];
    for (const url of [primary, fallback]) {
      const trimmed = url?.trim();
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed);
        list.push({
          url: trimmed,
          width: 1200,
          height: 630,
          alt: 'Tanmay Kirtania — Software Engineer',
        });
      }
    }
    return list.length > 0 ? list : undefined;
  };
  try {
    const supabase = createStaticClient();
    const { data } = await supabase
      .from('site_settings')
      .select(
        'site_name, site_description, default_seo_title, default_seo_description, default_og_image_url, cover_image_url, favicon_url',
      )
      .limit(1)
      .maybeSingle();

    if (data) {
      const title = data.default_seo_title ?? data.site_name ?? 'Tanmay Kirtania';
      const description =
        data.default_seo_description ??
        data.site_description ??
        'Software Engineer — Backend & Infrastructure';
      const siteName = data.site_name ?? 'Tanmay Kirtania';
      return {
        metadataBase: new URL(siteUrl),
        title: {
          default: title,
          template: `%s — ${siteName}`,
        },
        description,
        authors: [{ name: siteName, url: siteUrl }],
        creator: siteName,
        openGraph: {
          title,
          description,
          url: siteUrl,
          siteName,
          images: ogImages(data.default_og_image_url, data.cover_image_url),
          type: 'website',
          locale: 'en_US',
        },
        twitter: {
          card: 'summary_large_image',
          title,
          description,
          images: data.default_og_image_url?.trim()
            ? [data.default_og_image_url.trim()]
            : undefined,
        },
        alternates: { canonical: siteUrl },
        icons: {
          icon: [
            { url: data.favicon_url?.trim() || '/favicon.svg' },
            { url: '/favicon.ico', sizes: '48x48', type: 'image/x-icon' },
          ],
          shortcut: '/favicon.ico',
          apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
        },
        manifest: '/site.webmanifest',
        ...(fbAppId ? { other: { 'fb:app_id': fbAppId } } : {}),
      };
    }
  } catch {
    // fallback below
  }

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: 'Tanmay Kirtania — Software Engineer',
      template: '%s — Tanmay Kirtania',
    },
    description:
      'Staff Software Engineer specializing in WordPress plugin architecture, WooCommerce, and AI integrations. Currently building at Awesome Motive.',
    openGraph: { type: 'website', siteName: 'Tanmay Kirtania', url: siteUrl },
    twitter: { card: 'summary_large_image' },
    alternates: { canonical: siteUrl },
    icons: {
      icon: [
        { url: '/favicon.svg' },
        { url: '/favicon.ico', sizes: '48x48', type: 'image/x-icon' },
      ],
      shortcut: '/favicon.ico',
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    manifest: '/site.webmanifest',
    ...(fbAppId ? { other: { 'fb:app_id': fbAppId } } : {}),
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Frontend theme override — undefined when the hardcoded Dark default
  // applies. Fail silently so layout never blocks.
  let themeVars: Record<string, string> | undefined;
  let colorScheme: 'light' | 'dark' = 'dark';
  // Site-wide Person/Organization/WebSite JSON-LD — fail-safe.
  let personLd: Record<string, unknown> | null = null;
  let orgLd: Record<string, unknown> | null = null;
  let websiteLd: Record<string, unknown> | null = null;
  try {
    const { frontendThemeVars, themeScheme } = await import('@/lib/brand/theme');
    const supabase = createStaticClient();
    const { data } = await supabase
      .from('theme_settings')
      .select('*')
      .eq('area', 'frontend')
      .maybeSingle();
    themeVars = frontendThemeVars(data);
    colorScheme = themeScheme(data);
  } catch {}
  try {
    const { personJsonLd, organizationJsonLd, websiteJsonLd } = await import('@/lib/seo/social');
    const supabase = createStaticClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
    const { data: profile } = await supabase
      .from('profiles')
      .select(
        'name, nickname, headline, profile_image_url, github_url, linkedin_url, twitter_url, facebook_url, instagram_url, youtube_url, wordpress_url, medium_url, devto_url, stackoverflow_url, dribbble_url, upwork_url, freelancer_url, fiverr_url, website_url, buymeacoffee_url, patreon_url, github_sponsors_url',
      )
      .limit(1)
      .maybeSingle();
    personLd = personJsonLd(profile, siteUrl);
    // Prefer the uploaded logo when absolute; relative paths and empties
    // fall back to the bundled touch icon so the URL stays absolute.
    let orgLogo = `${siteUrl}/apple-touch-icon.png`;
    try {
      const { data: brand } = await supabase
        .from('site_settings')
        .select('logo_url')
        .limit(1)
        .maybeSingle();
      const uploaded = brand?.logo_url?.trim();
      if (uploaded && /^https?:\/\//i.test(uploaded)) orgLogo = uploaded;
    } catch {}
    orgLd = organizationJsonLd(siteUrl, orgLogo);
    websiteLd = websiteJsonLd(siteUrl);
  } catch {}

  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body
        className="min-h-full flex flex-col"
        style={themeVars as React.CSSProperties}
        data-scheme={colorScheme}
      >
        {personLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
          />
        )}
        {orgLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }}
          />
        )}
        {websiteLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
          />
        )}
        <HideOnAdmin>
          <Header />
          <StickyHeader />
        </HideOnAdmin>
        <main className="flex-1 flex flex-col">{children}</main>
        <HideOnAdmin>
          <Footer />
        </HideOnAdmin>
        <HashScroll />
        <HideOnAdmin>
          <CommandPalette />
          <BackToTop />
          <ContactWidget />
        </HideOnAdmin>
        <Analytics />
      </body>
    </html>
  );
}

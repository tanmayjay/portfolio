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
  try {
    const supabase = createStaticClient();
    const { data } = await supabase
      .from('site_settings')
      .select(
        'site_name, site_description, default_seo_title, default_seo_description, default_og_image_url, favicon_url',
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
          images: data.default_og_image_url ? [data.default_og_image_url] : undefined,
          type: 'website',
          locale: 'en_US',
        },
        twitter: {
          card: 'summary_large_image',
          title,
          description,
          images: data.default_og_image_url ? [data.default_og_image_url] : undefined,
        },
        alternates: { canonical: siteUrl },
        icons: {
          icon: [
            { url: data.favicon_url ?? '/favicon.svg' },
            { url: '/favicon.ico', sizes: '48x48', type: 'image/x-icon' },
          ],
          shortcut: '/favicon.ico',
          apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
        },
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
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Frontend theme vars — fail silently so layout never blocks.
  let themeVars: Record<string, string> | undefined;
  // Site-wide Person JSON-LD with social sameAs — also fail-safe.
  let personLd: Record<string, unknown> | null = null;
  try {
    const { tokensToVars } = await import('@/lib/brand/presets');
    const supabase = createStaticClient();
    const { data } = await supabase
      .from('theme_settings')
      .select('*')
      .eq('area', 'frontend')
      .maybeSingle();
    if (data) {
      // Validate CTA stays green; fallback to token default if invalid.
      const { assertGreenHue } = await import('@/lib/utils/colors');
      themeVars = tokensToVars({
        ...data,
        cta_green: assertGreenHue(data.cta_green ?? '#3ecf76', '#3ecf76'),
      });
    }
  } catch {}
  try {
    const { personJsonLd } = await import('@/lib/seo/social');
    const supabase = createStaticClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
    const { data: profile } = await supabase
      .from('profiles')
      .select(
        'name, nickname, headline, profile_image_url, github_url, linkedin_url, twitter_url, facebook_url, instagram_url, youtube_url, wordpress_url, medium_url, devto_url, stackoverflow_url, dribbble_url, website_url, buymeacoffee_url, patreon_url, github_sponsors_url',
      )
      .limit(1)
      .maybeSingle();
    personLd = personJsonLd(profile, siteUrl);
  } catch {}

  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" style={themeVars as React.CSSProperties}>
        {personLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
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
        </HideOnAdmin>
        <Analytics />
      </body>
    </html>
  );
}

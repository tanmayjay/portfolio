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
      return {
        metadataBase: new URL(siteUrl),
        title: {
          default: title,
          template: `%s — ${data.site_name ?? 'Tanmay Kirtania'}`,
        },
        description,
        openGraph: {
          title,
          description,
          url: siteUrl,
          siteName: data.site_name ?? 'Tanmay Kirtania',
          images: data.default_og_image_url ? [data.default_og_image_url] : undefined,
          type: 'website',
        },
        twitter: {
          card: 'summary_large_image',
          title,
          description,
          images: data.default_og_image_url ? [data.default_og_image_url] : undefined,
        },
        alternates: { canonical: siteUrl },
        icons: {
          icon: data.favicon_url ?? '/favicon.svg',
          apple: '/apple-touch-icon.svg',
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
    icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.svg' },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Fetch theme + nav for CSS vars — fail silently so layout never blocks.
  let themeVars: Record<string, string> | undefined;
  try {
    const supabase = createStaticClient();
    const { data } = await supabase.from('theme_settings').select('*').limit(1).maybeSingle();
    if (data) {
      // Validate CTA stays green; fallback to token default if invalid.
      const { assertGreenHue } = await import('@/lib/utils/colors');
      const cta = assertGreenHue(data.cta_green ?? '#3ecf76', '#3ecf76');
      themeVars = {
        '--bg-base': data.bg_base ?? '#121214',
        '--accent-about': data.accent_about ?? '#7d9c8a',
        '--accent-experience': data.accent_experience ?? '#e0a458',
        '--accent-services': data.accent_services ?? '#6c8ee0',
        '--accent-products': data.accent_products ?? '#c97fd1',
        '--accent-blog': data.accent_blog ?? '#5fb8c9',
        '--cta-green': cta,
      };
    }
  } catch {}

  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" style={themeVars as React.CSSProperties}>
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

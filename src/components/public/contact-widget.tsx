import { getProfile } from '@/lib/data/profile';
import { createStaticClient } from '@/lib/supabase/static';

import { ContactWidgetDialog, type ContactGroup, type ContactLink } from './contact-widget-dialog';

// Server wrapper: renders the floating contact-links widget only when
// explicitly enabled. The card is built from profile data already in the
// DB — never a third-party embed. Taplink appears here (and on /contact)
// but never in the footer or hero.
export async function ContactWidget() {
  const profile = await getProfile();
  if (profile?.contact_widget_enabled !== true) return null;

  const supabase = createStaticClient();
  let favicon: string | null = null;
  let logo: string | null = null;
  try {
    const { data } = await supabase
      .from('site_settings')
      .select('logo_url, favicon_url')
      .limit(1)
      .maybeSingle();
    if (data?.favicon_url?.trim()) favicon = data.favicon_url.trim();
    if (data?.logo_url?.trim()) logo = data.logo_url.trim();
  } catch {}

  // CV download — same source as /cv: direct PDF URL or signed Storage URL.
  let cvHref: string | null = null;
  try {
    const { data: cv } = await supabase
      .from('cv_settings')
      .select('pdf_url, pdf_storage_path')
      .maybeSingle();
    cvHref = cv?.pdf_url?.trim() || null;
    if (!cvHref && cv?.pdf_storage_path?.trim()) {
      const { data } = await supabase.storage
        .from('documents')
        .createSignedUrl(cv.pdf_storage_path.replace(/^documents\//, ''), 3600);
      cvHref = data?.signedUrl ?? null;
    }
  } catch {}

  const link = (label: string, href?: string | null): ContactLink | null =>
    href?.trim() ? { label, href: href.trim() } : null;

  // Widget groups in display order. Resume/Email render above as
  // headerless top actions; links missing from every group fall into
  // the last group ($ more) so new platforms never silently vanish.
  const GROUP_ORDER: { prompt: string; labels: string[] }[] = [
    { prompt: 'code', labels: ['GitHub', 'WordPress'] },
    { prompt: 'social', labels: ['LinkedIn', 'X / Twitter', 'Facebook', 'Instagram'] },
    { prompt: 'writing', labels: ['Dev.to', 'Stack Overflow', 'Medium'] },
    { prompt: 'freelance', labels: ['Upwork', 'Freelancer', 'Fiverr', 'Dribbble'] },
    { prompt: 'support', labels: ['Buy Me a Coffee', 'Patreon', 'GitHub Sponsors'] },
    { prompt: 'more', labels: ['YouTube', 'Taplink', 'Website'] },
  ];

  const socials = [
    link('GitHub', profile?.github_url),
    link('LinkedIn', profile?.linkedin_url),
    link('X / Twitter', profile?.twitter_url),
    link('Facebook', profile?.facebook_url),
    link('Instagram', profile?.instagram_url),
    link('YouTube', profile?.youtube_url),
    link('WordPress', profile?.wordpress_url),
    link('Medium', profile?.medium_url),
    link('Stack Overflow', profile?.stackoverflow_url),
    link('Dev.to', profile?.devto_url),
    link('Dribbble', profile?.dribbble_url),
    link('Upwork', profile?.upwork_url),
    link('Freelancer', profile?.freelancer_url),
    link('Fiverr', profile?.fiverr_url),
    link('Buy Me a Coffee', profile?.buymeacoffee_url),
    link('Patreon', profile?.patreon_url),
    link('GitHub Sponsors', profile?.github_sponsors_url),
    link('Taplink', profile?.taplink_url),
    link('Website', profile?.website_url),
  ].filter((s): s is ContactLink => s !== null);

  const groups: ContactGroup[] = GROUP_ORDER.map((g) => ({
    prompt: g.prompt,
    links: g.labels.flatMap((label) => socials.filter((s) => s.label === label)),
  }));
  const grouped = new Set(groups.flatMap((g) => g.links.map((l) => l.label)));
  const leftovers = socials.filter((s) => !grouped.has(s.label));
  if (leftovers.length > 0) groups[groups.length - 1].links.push(...leftovers);
  const visibleGroups = groups.filter((g) => g.links.length > 0);

  const email = profile?.email?.trim() || null;
  if (!email && visibleGroups.length === 0) return null;

  const iconUrl = favicon ?? '/favicon.svg';
  // Floating button shows the uploaded site logo first, then the tab
  // icon, then the bundled links mark.
  const triggerIconUrl = logo ?? favicon ?? '/logo-links.svg';

  return (
    <ContactWidgetDialog
      name={profile?.name ?? 'Tanmay Kirtania'}
      headline={profile?.headline}
      avatarUrl={profile?.profile_image_url}
      fallbackIconUrl={iconUrl}
      triggerIconUrl={triggerIconUrl}
      email={email}
      groups={visibleGroups}
      cvHref={cvHref}
    />
  );
}

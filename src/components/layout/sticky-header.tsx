import { getProfile } from '@/lib/data/profile';

import { StickyHeaderInner } from './sticky-header-inner';

/** Slim transparent header that takes over once the main header scrolls away. */
export async function StickyHeader() {
  let siteName = 'Tanmay Kirtania';
  try {
    const profile = await getProfile();
    if (profile?.name?.trim()) siteName = profile.name.trim();
  } catch {}
  return <StickyHeaderInner siteName={siteName} />;
}

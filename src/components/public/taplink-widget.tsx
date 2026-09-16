import { getProfile } from '@/lib/data/profile';
import { toTaplinkEmbedUrl } from '@/lib/taplink';

import { TaplinkWidgetDialog } from './taplink-widget-dialog';

// Server wrapper: renders the floating widget only when a valid Taplink URL
// is stored. Never appears in footer/hero/contact lists or SEO metadata.
export async function TaplinkWidget() {
  const profile = await getProfile();
  const embedUrl = toTaplinkEmbedUrl(profile?.taplink_url);
  if (!embedUrl) return null;
  return <TaplinkWidgetDialog embedUrl={embedUrl} />;
}

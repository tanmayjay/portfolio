import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';

import { updateSiteAction } from './actions';
import { SiteForm } from './site-form';

export default async function SettingsAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from('site_settings').select('*').maybeSingle();

  return (
    <div>
      <AdminPageHeader
        title="Site settings"
        description="Singleton — site name, SEO defaults, OG image, favicon"
      />
      <SiteForm site={data} action={updateSiteAction} />
    </div>
  );
}

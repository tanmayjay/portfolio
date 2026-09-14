import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';

import { updateEmailAction, updateSiteAction } from './actions';
import { EmailForm } from './email-form';
import { SiteForm } from './site-form';
import { SettingsPasswordSection } from './password-section';

export default async function SettingsAdminPage() {
  const user = await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from('site_settings').select('*').maybeSingle();
  const { data: emailSettings } = await supabase.from('email_settings').select('*').maybeSingle();

  return (
    <div>
      <AdminPageHeader
        title="Site settings"
        description="Singleton — site name, SEO defaults, OG image, favicon"
      />
      <SiteForm
        site={data}
        action={updateSiteAction}
        securitySection={<SettingsPasswordSection email={user.email ?? ''} />}
      />
      <div className="mt-5">
        <EmailForm settings={emailSettings} action={updateEmailAction} />
      </div>
    </div>
  );
}

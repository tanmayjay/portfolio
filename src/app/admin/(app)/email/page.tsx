import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';

import { updateEmailAction } from './actions';
import { EmailForm } from './email-form';

export default async function EmailAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: emailSettings } = await supabase.from('email_settings').select('*').maybeSingle();

  return (
    <div>
      <AdminPageHeader
        title="Email settings"
        description="SMTP for contact-form notifications — sent alongside the inbox copy"
      />
      <div className="mt-6">
        <EmailForm settings={emailSettings} action={updateEmailAction} />
      </div>
    </div>
  );
}

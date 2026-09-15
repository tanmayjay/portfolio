import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';

import { IntegrationsClient } from './integrations-client';

export default async function IntegrationsAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('integrations')
    .select('username, is_connected, updated_at')
    .eq('provider', 'github')
    .maybeSingle();

  const missingTable =
    !!error && /integrations|schema cache|relation .* does not exist/i.test(error.message);

  return (
    <div>
      <AdminPageHeader
        title="Integrations"
        description="Connect third-party services that power the homepage — starting with GitHub"
      />
      {missingTable ? (
        <div className="mt-6 rounded-xl border border-[#e0a458]/40 bg-[#e0a458]/10 p-5 text-sm leading-6 text-[#e0a458]">
          The <span className="font-mono">integrations</span> table is missing. Apply{' '}
          <span className="font-mono">supabase/migrations/031_integrations.sql</span> and set the
          server-only <span className="font-mono">INTEGRATIONS_ENCRYPTION_KEY</span> in{' '}
          <span className="font-mono">.env.local</span>, then reload this page.
        </div>
      ) : (
        <IntegrationsClient
          github={{
            username: data?.username ?? null,
            connected: data?.is_connected ?? false,
            updatedAt: data?.updated_at ?? null,
          }}
        />
      )}
    </div>
  );
}

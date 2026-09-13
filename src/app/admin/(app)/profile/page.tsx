import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';

import { updateProfileAction } from './actions';
import { ProfileForm } from './profile-form';

export default async function ProfileAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from('profiles').select('*').maybeSingle();

  return (
    <div>
      <AdminPageHeader title="Profile" description="Singleton — name, headline, bio, socials" />
      <ProfileForm profile={data} action={updateProfileAction} />
    </div>
  );
}

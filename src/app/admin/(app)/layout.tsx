import { requireAdmin } from '@/lib/auth/require-admin';
import { AdminShell } from '@/components/admin/admin-shell';
import { createClient } from '@/lib/supabase/server';

const env = process.env.VERCEL_ENV ?? 'local';

export default async function AdminAppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();

  let siteName = 'Tanmay Kirtania';
  let logoUrl: string | null = null;
  let nickname: string | null = null;
  let displayName: string | null = null;
  let fullName: string | null = null;
  let avatarUrl: string | null = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('site_settings')
      .select('site_name, logo_url')
      .limit(1)
      .maybeSingle();
    if (data?.site_name) siteName = data.site_name;
    if (data?.logo_url?.trim()) logoUrl = data.logo_url.trim();
  } catch {}

  // Fall back to profile name when site settings are empty.
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('profiles')
      .select('name, nickname')
      .limit(1)
      .maybeSingle();
    if (data?.name && siteName === 'Tanmay Kirtania') siteName = data.name;
    if (data?.name?.trim()) fullName = data.name.trim();
    if (data?.nickname?.trim()) nickname = data.nickname.trim();
  } catch {}

  // Separate read so DBs without migration 010 keep working (falls back to email).
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('profiles')
      .select('display_name, profile_image_url')
      .limit(1)
      .maybeSingle();
    if (data?.display_name?.trim()) displayName = data.display_name.trim();
    if (data?.profile_image_url?.trim()) avatarUrl = data.profile_image_url.trim();
  } catch {}

  let unreadMessages = 0;
  try {
    const supabase = await createClient();
    const { count } = await supabase
      .from('contact_messages')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'new');
    unreadMessages = count ?? 0;
  } catch {}

  return (
    <AdminShell
      siteName={siteName}
      logoUrl={logoUrl}
      nickname={nickname}
      displayName={displayName}
      fullName={fullName}
      avatarUrl={avatarUrl}
      email={user.email ?? ''}
      env={env}
      unreadMessages={unreadMessages}
    >
      {children}
    </AdminShell>
  );
}

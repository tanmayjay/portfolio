import { requireAdmin } from '@/lib/auth/require-admin';
import { Sidebar } from '@/components/admin/sidebar';
import { Topbar } from '@/components/admin/topbar';
import { createClient } from '@/lib/supabase/server';

const env = process.env.VERCEL_ENV ?? 'local';

export default async function AdminAppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();

  let siteName = 'Tanmay Kirtania';
  let nickname: string | null = null;
  let displayName: string | null = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('site_settings')
      .select('site_name')
      .limit(1)
      .maybeSingle();
    if (data?.site_name) siteName = data.site_name;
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
    if (data?.nickname?.trim()) nickname = data.nickname.trim();
  } catch {}

  // Separate read so DBs without migration 010 keep working (falls back to email).
  try {
    const supabase = await createClient();
    const { data } = await supabase.from('profiles').select('display_name').limit(1).maybeSingle();
    if (data?.display_name?.trim()) displayName = data.display_name.trim();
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
    <div className="flex h-screen h-[100dvh] overflow-hidden bg-[var(--bg)]">
      <Sidebar siteName={siteName} nickname={nickname} unreadMessages={unreadMessages} />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar email={user.email ?? ''} env={env} nickname={nickname} displayName={displayName} />
        <div className="flex-1 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <div className="mx-auto w-full max-w-[1120px] px-6 py-8 sm:px-8">{children}</div>
        </div>
      </div>
    </div>
  );
}

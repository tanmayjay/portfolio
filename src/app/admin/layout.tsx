import { adminThemeVars } from '@/lib/brand/theme';
import { createClient } from '@/lib/supabase/server';

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  // Admin theme vars override the frontend ones via cascade — but only
  // when the admin selection differs from what's inherited. Otherwise
  // the hardcoded Dark default (or the frontend override) shows through.
  let adminVars: Record<string, string> | undefined;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('theme_settings')
      .select('*')
      .in('area', ['frontend', 'admin']);
    const rows = data ?? [];
    adminVars = adminThemeVars(
      rows.find((r) => r.area === 'admin'),
      rows.find((r) => r.area === 'frontend'),
    );
  } catch {}
  return (
    <div
      className="flex min-h-0 flex-1 flex-col bg-[var(--bg)]"
      style={adminVars as React.CSSProperties}
    >
      {children}
    </div>
  );
}

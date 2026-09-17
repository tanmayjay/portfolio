import { adminScheme, adminThemeVars } from '@/lib/brand/theme';
import { createClient } from '@/lib/supabase/server';

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  // Admin theme vars override the frontend ones via cascade — but only
  // when the admin selection differs from what's inherited. Otherwise
  // the hardcoded Dark default (or the frontend override) shows through.
  let adminVars: Record<string, string> | undefined;
  let scheme: 'light' | 'dark' = 'dark';
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('theme_settings')
      .select('*')
      .in('area', ['frontend', 'admin']);
    const rows = data ?? [];
    const adminRow = rows.find((r) => r.area === 'admin');
    const frontRow = rows.find((r) => r.area === 'frontend');
    adminVars = adminThemeVars(adminRow, frontRow);
    scheme = adminScheme(adminRow, frontRow);
  } catch {}
  return (
    <div
      className="flex min-h-0 flex-1 flex-col bg-[var(--bg)]"
      style={adminVars as React.CSSProperties}
      data-scheme={scheme}
    >
      {children}
    </div>
  );
}

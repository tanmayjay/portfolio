import { tokensToVars } from '@/lib/brand/presets';
import { createClient } from '@/lib/supabase/server';

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  // Admin theme vars override the frontend ones via cascade.
  let adminVars: Record<string, string> | undefined;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('theme_settings')
      .select('*')
      .eq('area', 'admin')
      .maybeSingle();
    if (data) adminVars = tokensToVars(data);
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

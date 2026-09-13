import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';

export default async function ThemeAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from('theme_settings').select('*').maybeSingle();
  return (
    <div>
      <AdminPageHeader title="Theme & menu" description="Accent colors + navigation order" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {data &&
          Object.entries({ about: data.accent_about, experience: data.accent_experience, services: data.accent_services, products: data.accent_products, blog: data.accent_blog, cta: data.cta_green }).map(
            ([k, v]) => (
              <div key={k} className="flex items-center justify-between rounded-[10px] border border-border bg-bg-card px-4 py-3">
                <span className="text-[13px] text-text-muted">{k}</span>
                <span className="flex items-center gap-2 font-mono text-xs text-text-faint">
                  {v} <span className="h-4 w-4 rounded" style={{ background: v as string }} />
                </span>
              </div>
            ),
          )}
      </div>
      <p className="mt-4 text-[13px] text-text-faint">Full picker + navigation drag-handle (design_concept.html:644) next iteration — CTA locked to green via colors.ts.</p>
    </div>
  );
}

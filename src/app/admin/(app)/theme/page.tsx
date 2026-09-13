import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';

import { createNavigationAction, deleteNavigationAction, updateNavigationAction, updateThemeAction } from './actions';
import { ThemeForm } from './theme-form';
import { NavigationForm } from './navigation-form';

export default async function ThemeAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const [{ data: theme }, { data: navItems }] = await Promise.all([
    supabase.from('theme_settings').select('*').maybeSingle(),
    supabase.from('navigation_items').select('*').order('display_order'),
  ]);

  return (
    <div className="space-y-10">
      <div>
        <AdminPageHeader title="Theme" description="Section accents + CTA green (locked to green hue 95-170)" />
        <ThemeForm theme={theme as Record<string, string> | null} action={updateThemeAction} />
      </div>

      <div>
        <AdminPageHeader title="Navigation" description="Label, href, type, order, visible, new tab" />
        <div className="mt-6 space-y-3">
          {(navItems ?? []).map((item) => (
            <div key={item.id} className="rounded-[10px] border border-border bg-bg-card p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-text">{item.label} <span className="font-mono text-xs text-text-faint">{item.href}</span></div>
                <form action={deleteNavigationAction.bind(null, item.id)}>
                  <Button type="submit" variant="ghost" size="sm" className="h-6 px-2 text-xs text-red-400 hover:text-red-300">Delete</Button>
                </form>
              </div>
              <NavigationForm item={item} action={updateNavigationAction.bind(null, item.id)} />
            </div>
          ))}
        </div>
        <div className="mt-8">
          <h3 className="font-display text-sm text-text">Add navigation item</h3>
          <NavigationForm action={createNavigationAction} />
        </div>
      </div>
    </div>
  );
}

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';

import {
  createNavigationAction,
  deleteNavigationAction,
  reorderNavigationAction,
  updateNavigationAction,
  updateThemeAction,
} from './actions';
import { ThemeForm } from './theme-form';
import { NavigationForm } from './navigation-form';
import { NavigationList } from '@/components/admin/navigation-list';

export default async function ThemeAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const [{ data: theme }, { data: navItems }] = await Promise.all([
    supabase.from('theme_settings').select('*').maybeSingle(),
    supabase.from('navigation_items').select('*').order('display_order'),
  ]);
  const items = navItems ?? [];

  return (
    <div className="space-y-10">
      <div>
        <AdminPageHeader
          title="Theme"
          description="Section accents + CTA green (locked to green hue 95-170)"
        />
        <ThemeForm theme={theme as Record<string, string> | null} action={updateThemeAction} />
      </div>

      <div>
        <AdminPageHeader
          title="Navigation"
          description="Drag to reorder — order drives the header and the homepage sections"
        />
        {items.length > 0 ? (
          <NavigationList ids={items.map((item) => item.id)} onReorder={reorderNavigationAction}>
            {items.map((item) => (
              <div key={item.id}>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-text">
                    {item.label}{' '}
                    <span className="font-mono text-xs text-text-faint">{item.href}</span>
                  </div>
                  <form action={deleteNavigationAction.bind(null, item.id)}>
                    <Button type="submit" variant="danger" size="sm" className="h-6 px-2 text-xs">
                      Delete
                    </Button>
                  </form>
                </div>
                <NavigationForm item={item} action={updateNavigationAction.bind(null, item.id)} />
              </div>
            ))}
          </NavigationList>
        ) : (
          <p className="mt-6 text-sm text-text-faint">No navigation items yet.</p>
        )}
        <div className="mt-8">
          <h3 className="font-display text-sm text-text">Add navigation item</h3>
          <NavigationForm action={createNavigationAction} />
        </div>
      </div>
    </div>
  );
}

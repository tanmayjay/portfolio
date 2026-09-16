import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { matchPreset } from '@/lib/brand/presets';
import { getGitHubConnection } from '@/lib/data/integrations';
import { getGitHubDashboardData } from '@/lib/data/github-dashboard';
import {
  DEFAULT_GITHUB_DISPLAY,
  getGitHubDisplaySettings,
  githubDisplayFixture,
} from '@/lib/data/github-display';
import { AdminPageHeader } from '@/components/admin/page-header';
import { DeleteButton } from '@/components/admin/delete-button';

import {
  applyThemePresetAction,
  createNavigationAction,
  deleteNavigationAction,
  reorderNavigationAction,
  updateGitHubDisplayAction,
  updateNavigationAction,
  updateThemeAction,
} from './actions';
import { ThemeForm } from './theme-form';
import { PresetGallery } from './preset-gallery';
import { GitHubDisplayForm } from './github-display-form';
import { NavigationForm } from './navigation-form';
import { NavigationList } from '@/components/admin/navigation-list';

export default async function ThemeAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const [{ data: themes }, { data: navItems }, githubConn, displaySettings] = await Promise.all([
    supabase.from('theme_settings').select('*'),
    supabase.from('navigation_items').select('*').order('display_order'),
    getGitHubConnection(),
    getGitHubDisplaySettings(),
  ]);
  const frontendTheme = (themes ?? []).find((t) => t.area === 'frontend') ?? null;
  const adminTheme = (themes ?? []).find((t) => t.area === 'admin') ?? null;
  const items = navItems ?? [];
  // Preview prefers live data; falls back to the deterministic fixture.
  const livePreview = githubConn.connected
    ? await getGitHubDashboardData(DEFAULT_GITHUB_DISPLAY).catch(() => null)
    : null;
  const previewData = livePreview ?? githubDisplayFixture();

  return (
    <div className="space-y-10">
      <div>
        <AdminPageHeader
          title="Presets"
          description="Curated themes — apply to both areas, or just one"
        />
        <PresetGallery
          current={{
            frontend: frontendTheme ? matchPreset(frontendTheme) : 'custom',
            admin: adminTheme ? matchPreset(adminTheme) : 'custom',
          }}
          onApply={applyThemePresetAction}
        />
      </div>

      <div>
        <AdminPageHeader title="Frontend theme" description="Public site colors" />
        <ThemeForm
          area="frontend"
          theme={frontendTheme as Record<string, string> | null}
          action={updateThemeAction}
        />
      </div>

      <div>
        <AdminPageHeader title="Admin theme" description="Dashboard colors" />
        <ThemeForm
          area="admin"
          theme={adminTheme as Record<string, string> | null}
          action={updateThemeAction}
        />
      </div>

      <div>
        <AdminPageHeader
          title="GitHub"
          description="Choose which blocks show in the homepage panel — preview updates instantly"
        />
        {githubConn.connected ? (
          <GitHubDisplayForm
            initial={displaySettings}
            previewData={previewData}
            previewLive={livePreview !== null}
            action={updateGitHubDisplayAction}
          />
        ) : (
          <p className="mt-6 text-sm text-text-muted">
            Connect GitHub first to customize this panel.{' '}
            <Link href="/admin/integrations" className="underline hover:text-text">
              Go to Integrations
            </Link>
          </p>
        )}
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
                  <DeleteButton
                    onDelete={deleteNavigationAction.bind(null, item.id)}
                    itemName={item.label}
                  />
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

import { getGitHubDashboardData } from '@/lib/data/github-dashboard';
import {
  DEFAULT_GITHUB_DISPLAY,
  getGitHubDisplaySettings,
  isGitHubSectionVisible,
  type GitHubDisplaySettings,
} from '@/lib/data/github-display';

import { GitHubPanel } from './github-panel';

/**
 * Homepage GitHub section. Reads display prefs first: hidden section
 * (or no visible block) renders nothing and skips every GitHub API call.
 * Pass `fields` to reuse preloaded prefs (e.g. the homepage section gate).
 *
 * Data always loads with all blocks enabled — the exact call the admin
 * preview uses — so the numbers match the preview. `settings` only gates
 * what renders, never how it's computed.
 */
export async function GitHubDashboard({ fields }: { fields?: GitHubDisplaySettings } = {}) {
  const settings = fields ?? (await getGitHubDisplaySettings());
  if (!isGitHubSectionVisible(settings)) return null;
  const data = await getGitHubDashboardData(DEFAULT_GITHUB_DISPLAY);
  if (!data) return null;
  return <GitHubPanel data={data} fields={settings} />;
}

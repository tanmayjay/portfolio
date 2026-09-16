import { getGitHubDashboardData } from '@/lib/data/github-dashboard';
import {
  getGitHubDisplaySettings,
  isGitHubSectionVisible,
  type GitHubDisplaySettings,
} from '@/lib/data/github-display';

import { GitHubPanel } from './github-panel';

/**
 * Homepage GitHub section. Reads display prefs first: hidden section
 * (or no visible block) renders nothing and skips every GitHub API call.
 * Pass `fields` to reuse preloaded prefs (e.g. the homepage section gate).
 */
export async function GitHubDashboard({ fields }: { fields?: GitHubDisplaySettings } = {}) {
  const settings = fields ?? (await getGitHubDisplaySettings());
  if (!isGitHubSectionVisible(settings)) return null;
  const data = await getGitHubDashboardData(settings);
  if (!data) return null;
  return <GitHubPanel data={data} fields={settings} />;
}

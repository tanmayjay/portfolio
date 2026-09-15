export type GitHubUser = {
  login: string;
  name: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
  avatar_url: string;
};

/**
 * Server fetch with timeout + graceful fallback — never blocks homepage.
 * Cache 1h (ISR style via fetch revalidate).
 */
export async function getGitHubUser(username: string): Promise<GitHubUser | null> {
  if (!username) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(process.env.GITHUB_TOKEN
          ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
          : {}),
      },
      next: { revalidate: 3600 },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as GitHubUser;
    return data;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

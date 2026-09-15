import { createServiceRoleClient } from '@/lib/supabase/server';

export type GitHubConnection = {
  connected: boolean;
  username: string;
  /** Decrypted PAT — server-only. Never pass to a client component. */
  token: string | null;
};

function fallbackUsername(): string {
  return (
    process.env.GITHUB_USERNAME ??
    process.env.NEXT_PUBLIC_GITHUB_USERNAME ??
    'tanmayjay'
  ).trim();
}

/**
 * Server-only reader for the GitHub integration.
 * Uses the service-role client so the public homepage can resolve the
 * configured username (and PAT for GraphQL) without exposing anything to
 * the browser. The PAT is decrypted via the pgcrypto rpc helper and stays
 * on the server.
 */
export async function getGitHubConnection(): Promise<GitHubConnection> {
  const fallback = fallbackUsername();
  try {
    const supabase = await createServiceRoleClient();
    const { data, error } = await supabase
      .from('integrations')
      .select('username, is_connected')
      .eq('provider', 'github')
      .maybeSingle();
    if (error || !data) return { connected: false, username: fallback, token: null };

    const username = data.username?.trim() || fallback;
    if (!data.is_connected) return { connected: false, username, token: null };

    const key = process.env.INTEGRATIONS_ENCRYPTION_KEY ?? '';
    if (!key) return { connected: false, username, token: null };

    const { data: token, error: tokenError } = await supabase.rpc('get_integration_secret', {
      p_provider: 'github',
      p_key: key,
    });
    if (tokenError || !token) return { connected: false, username, token: null };
    return { connected: true, username, token };
  } catch {
    return { connected: false, username: fallback, token: null };
  }
}

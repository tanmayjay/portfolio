'use server';

import { revalidatePath } from 'next/cache';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { zodFormError, type FieldIssue } from '@/lib/validation/form-error';
import { githubIntegrationSchema, githubUsernameSchema } from '@/lib/validation/integration';

export type GitHubIntegrationState = {
  error: string | null;
  success: string | null;
  issues?: FieldIssue[];
};

export type GitHubTestResult = { ok: boolean; message: string };

const MISSING_TABLE_HINT =
  'Integrations table missing — apply supabase/migrations/031_integrations.sql, then try again.';

function encryptionKey(): string | null {
  const key = process.env.INTEGRATIONS_ENCRYPTION_KEY?.trim();
  return key ? key : null;
}

async function fetchWithTimeout(url: string, token: string): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    return await fetch(url, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

function isMissingTable(message: string): boolean {
  return /integrations|schema cache|relation .* does not exist/i.test(message);
}

export async function saveGitHubAction(
  prevState: GitHubIntegrationState,
  formData: FormData,
): Promise<GitHubIntegrationState> {
  await requireAdmin();
  void prevState;

  const username = String(formData.get('username') ?? '').trim();
  const token = String(formData.get('token') ?? '').trim();

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from('integrations')
    .select('id, is_connected')
    .eq('provider', 'github')
    .maybeSingle();

  // Connected + blank token: username-only update, keep the saved PAT.
  if (!token && existing?.is_connected) {
    const userParsed = githubUsernameSchema.safeParse(username);
    if (!userParsed.success) {
      return { ...zodFormError(userParsed.error, 'Invalid input.'), success: null };
    }
    const { error } = await supabase
      .from('integrations')
      .update({ username: userParsed.data })
      .eq('provider', 'github');
    if (error) {
      if (isMissingTable(error.message)) return { error: MISSING_TABLE_HINT, success: null };
      return { error: error.message, success: null };
    }
    revalidatePath('/admin/integrations');
    revalidatePath('/');
    return { error: null, success: 'GitHub username updated.' };
  }

  const parsed = githubIntegrationSchema.safeParse({ username, token });
  if (!parsed.success) {
    // Friendlier message when only the token is missing on first connect.
    const tokenIssue = parsed.error.issues.find((i) => i.path[0] === 'token');
    if (!token && tokenIssue) {
      return { error: 'A personal access token is required to connect.', success: null };
    }
    return { ...zodFormError(parsed.error, 'Invalid input.'), success: null };
  }

  const key = encryptionKey();
  if (!key) {
    return {
      error: 'INTEGRATIONS_ENCRYPTION_KEY is not set — add it to .env.local, then try again.',
      success: null,
    };
  }

  // Verify the token + username against GitHub before storing anything.
  let tokenLogin: string | null = null;
  try {
    const [meRes, userRes] = await Promise.all([
      fetchWithTimeout('https://api.github.com/user', parsed.data.token),
      fetch(`https://api.github.com/users/${encodeURIComponent(parsed.data.username)}`, {
        headers: { Accept: 'application/vnd.github+json' },
        next: { revalidate: 0 },
      }),
    ]);
    if (meRes.status === 401 || meRes.status === 403) {
      return {
        error: 'That token was rejected by GitHub (401/403). Check it and try again.',
        success: null,
      };
    }
    if (!meRes.ok)
      return { error: 'Could not verify the token with GitHub. Try again.', success: null };
    if (userRes.status === 404) {
      return { error: `GitHub user “${parsed.data.username}” was not found.`, success: null };
    }
    const me = (await meRes.json()) as { login?: string };
    tokenLogin = me.login ?? null;
  } catch {
    return {
      error: 'Could not reach GitHub to verify. Check your connection and try again.',
      success: null,
    };
  }

  const { error } = await supabase.rpc('set_integration_secret', {
    p_provider: 'github',
    p_username: parsed.data.username,
    p_token: parsed.data.token,
    p_key: key,
  });
  if (error) {
    if (isMissingTable(error.message)) return { error: MISSING_TABLE_HINT, success: null };
    return { error: error.message, success: null };
  }

  revalidatePath('/admin/integrations');
  revalidatePath('/');
  const mismatch =
    tokenLogin && tokenLogin.toLowerCase() !== parsed.data.username.toLowerCase()
      ? ` (Note: the token belongs to @${tokenLogin} — public data for @${parsed.data.username} will still load.)`
      : '';
  return { error: null, success: `GitHub connected as @${parsed.data.username}.${mismatch}` };
}

export async function testGitHubAction(username: string, token: string): Promise<GitHubTestResult> {
  await requireAdmin();
  const userParsed = githubUsernameSchema.safeParse(username.trim());
  if (!userParsed.success) {
    return { ok: false, message: userParsed.error.issues[0]?.message ?? 'Invalid username.' };
  }
  if (!token.trim()) {
    return { ok: false, message: 'Enter a token to test the connection.' };
  }
  try {
    const meRes = await fetchWithTimeout('https://api.github.com/user', token.trim());
    if (meRes.status === 401 || meRes.status === 403) {
      return { ok: false, message: 'Token rejected by GitHub (401/403).' };
    }
    if (!meRes.ok) return { ok: false, message: 'GitHub did not accept the request. Try again.' };
    const me = (await meRes.json()) as { login?: string };
    // Pinned items need GraphQL — probe it so “connected” really means pinned works.
    const gqlRes = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query:
          'query ($login: String!) { user(login: $login) { pinnedItems(first: 1, types: REPOSITORY) { totalCount } } }',
        variables: { login: userParsed.data },
      }),
    });
    if (!gqlRes.ok) {
      return {
        ok: true,
        message: `REST ok as @${me.login ?? 'unknown'} — but GraphQL (pinned repos) failed. The dashboard will use Recent + Top instead.`,
      };
    }
    return {
      ok: true,
      message: `Connected — token valid${me.login ? ` as @${me.login}` : ''}, pinned repos readable.`,
    };
  } catch {
    return { ok: false, message: 'Could not reach GitHub. Check your connection and try again.' };
  }
}

export async function disconnectGitHubAction(): Promise<GitHubIntegrationState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc('clear_integration_secret', { p_provider: 'github' });
  if (error) {
    if (isMissingTable(error.message)) return { error: MISSING_TABLE_HINT, success: null };
    return { error: error.message, success: null };
  }
  revalidatePath('/admin/integrations');
  revalidatePath('/');
  return {
    error: null,
    success: 'GitHub disconnected. The homepage now shows Recent + Top repos.',
  };
}

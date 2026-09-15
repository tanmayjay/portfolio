import Link from 'next/link';

import { getGitHubUser } from '@/lib/github';

export async function GitHubWidget() {
  const username =
    process.env.GITHUB_USERNAME ?? process.env.NEXT_PUBLIC_GITHUB_USERNAME ?? 'tanmayjay';
  const user = await getGitHubUser(username);
  if (!user) return null;

  return (
    <div className="rounded-[10px] border border-border bg-bg-card p-5">
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={user.avatar_url}
          alt={`${user.login} avatar`}
          width={40}
          height={40}
          className="h-10 w-10 rounded-full"
        />
        <div>
          <div className="text-sm font-medium text-text">{user.name ?? user.login}</div>
          <Link
            href={user.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs text-text-faint hover:text-text-muted"
          >
            @{user.login}
          </Link>
        </div>
      </div>
      {user.bio && <p className="mt-3 text-sm text-text-muted">{user.bio}</p>}
      <div className="mt-3 flex gap-4 font-mono text-xs text-text-faint">
        <span>{user.public_repos} repos</span>
        <span>{user.followers} followers</span>
      </div>
    </div>
  );
}

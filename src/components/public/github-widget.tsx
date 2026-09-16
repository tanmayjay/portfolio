import Image from 'next/image';
import Link from 'next/link';

import { getGitHubUser } from '@/lib/github';

export async function GitHubWidget() {
  const username =
    process.env.GITHUB_USERNAME ?? process.env.NEXT_PUBLIC_GITHUB_USERNAME ?? 'tanmayjay';
  const user = await getGitHubUser(username);
  if (!user) return null;

  return (
    <Link
      href={user.html_url}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex h-full flex-col overflow-hidden rounded-[10px] border border-border bg-bg-card p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors hover:border-[color-mix(in_srgb,var(--accent-about)_18%,var(--border))]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(520px circle at 0% 0%, color-mix(in srgb, var(--accent-about) 7%, transparent), transparent 55%)',
        }}
      />
      <div className="relative flex items-center gap-3">
        <Image
          src={user.avatar_url}
          alt={`${user.login} avatar`}
          width={80}
          height={80}
          sizes="40px"
          className="h-10 w-10 rounded-full"
        />
        <div>
          <div className="text-sm font-medium text-text">{user.name ?? user.login}</div>
          <span className="font-mono text-xs text-text-faint">GitHub · @{user.login}</span>
        </div>
        <span
          aria-hidden
          className="ml-auto shrink-0 text-text-faint transition-transform group-hover:translate-x-0.5"
        >
          ↗
        </span>
      </div>
      {user.bio && <p className="relative mt-3 text-sm text-text-muted">{user.bio}</p>}
      <div className="relative mt-3 flex gap-4 font-mono text-xs text-text-faint">
        <span>{user.public_repos} repos</span>
        <span>{user.followers} followers</span>
      </div>
    </Link>
  );
}

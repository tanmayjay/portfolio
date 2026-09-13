import Link from 'next/link';

import { getProfile } from '@/lib/data/profile';

export async function Footer() {
  const profile = await getProfile();
  const year = new Date().getFullYear();
  const name = profile?.name ?? 'Tanmay Kirtania';

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-4 px-6 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10 text-[13px] text-text-faint">
        <div>© {year} {name}</div>
        <div className="flex gap-5">
          {profile?.github_url && (
            <Link href={profile.github_url} target="_blank" rel="noopener noreferrer" className="hover:text-text-muted transition-colors">
              GitHub
            </Link>
          )}
          {profile?.linkedin_url && (
            <Link href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="hover:text-text-muted transition-colors">
              LinkedIn
            </Link>
          )}
          {profile?.twitter_url && (
            <Link href={profile.twitter_url} target="_blank" rel="noopener noreferrer" className="hover:text-text-muted transition-colors">
              X
            </Link>
          )}
          {!profile?.github_url && !profile?.linkedin_url && !profile?.twitter_url && (
            <>
              <span>GitHub</span>
              <span>LinkedIn</span>
              <span>X</span>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}

'use client';

import { useEffect, useState, useTransition } from 'react';

import { togglePostUpvote } from '@/app/blog/actions';

function storageKey(postId: string): string {
  return `upvoted:${postId}`;
}

export function UpvoteButton({
  postId,
  slug,
  initialUpvotes,
  initialVoted,
  compact = false,
  votedKnown = false,
}: {
  postId: string;
  slug: string;
  initialUpvotes: number;
  initialVoted: boolean;
  compact?: boolean;
  /**
   * True when `initialVoted` was checked server-side for this visitor
   * (detail page). Then the server is the source of truth and any stale
   * localStorage entry is discarded. Cards leave this false so a previous
   * visit still paints instantly from localStorage.
   */
  votedKnown?: boolean;
}) {
  const [upvotes, setUpvotes] = useState(initialUpvotes);
  // First render must match the server output, so `voted` initialises from
  // props only. A stale localStorage entry (previous visit) is applied in an
  // effect after hydration — reading it during render is what caused the
  // "server rendered text didn't match the client" hydration crash on cards.
  // votedKnown (detail page): the server checked this visitor, so its verdict
  // is used as-is — localStorage is never consulted and can't override it.
  const [voted, setVoted] = useState(initialVoted);
  useEffect(() => {
    if (votedKnown || initialVoted) return;
    try {
      if (window.localStorage.getItem(storageKey(postId)) === '1') {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- post-hydration sync from localStorage
        setVoted(true);
      }
    } catch {}
  }, [postId, votedKnown, initialVoted]);
  const [isPending, startTransition] = useTransition();

  const onToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isPending) return;
    const nextVoted = !voted;
    setVoted(nextVoted);
    setUpvotes((n) => n + (nextVoted ? 1 : -1));
    startTransition(async () => {
      const res = await togglePostUpvote(postId, slug);
      if ('error' in res) {
        // Revert optimistic update on failure.
        setVoted(!nextVoted);
        setUpvotes((n) => n + (nextVoted ? -1 : 1));
        return;
      }
      setUpvotes(res.upvotes);
      setVoted(res.voted);
      try {
        if (res.voted) window.localStorage.setItem(storageKey(postId), '1');
        else window.localStorage.removeItem(storageKey(postId));
      } catch {}
    });
  };

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={isPending}
      aria-pressed={voted}
      aria-label={voted ? 'Unlike this post' : 'Like this post'}
      title={voted ? 'Unlike this post' : 'Like this post'}
      className={`group inline-flex cursor-pointer items-center gap-1.5 rounded-full border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/60 disabled:cursor-wait disabled:opacity-60 motion-safe:hover:-translate-y-0.5 motion-safe:hover:scale-105 motion-safe:active:scale-95 ${
        compact ? 'px-2.5 py-1 font-mono text-[11.5px]' : 'px-3.5 py-1.5 font-mono text-xs'
      } ${
        voted
          ? 'border-red-400/50 bg-red-500/10 text-red-300 shadow-[0_0_14px_rgba(248,113,113,0.25)]'
          : 'border-border text-text-faint [@media(hover:hover)]:hover:border-red-400/50 [@media(hover:hover)]:hover:bg-red-500/10 [@media(hover:hover)]:hover:text-red-300 [@media(hover:hover)]:hover:shadow-[0_0_14px_rgba(248,113,113,0.25)]'
      }`}
    >
      <span
        aria-hidden="true"
        className={compact ? 'text-[13px] leading-none' : 'text-[15px] leading-none'}
      >
        {voted ? (
          '❤️'
        ) : (
          <>
            {/* Red preview only where hover really exists — on touch,
                :hover sticks after a tap and would fake the voted look. */}
            <span className="[@media(hover:hover)]:group-hover:hidden">🤍</span>
            <span className="hidden [@media(hover:hover)]:group-hover:inline">❤️</span>
          </>
        )}
      </span>
      <span>{upvotes}</span>
    </button>
  );
}

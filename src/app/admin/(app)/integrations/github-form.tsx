'use client';

import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import {
  disconnectGitHubAction,
  saveGitHubAction,
  testGitHubAction,
  type GitHubTestResult,
} from './actions';
import type { GitHubSummary } from './integrations-client';

export function GitHubForm({
  summary,
  onClose,
  onChanged,
}: {
  summary: GitHubSummary;
  onClose: () => void;
  onChanged: (next: GitHubSummary) => void;
}) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(saveGitHubAction, {
    error: null,
    success: null,
  });
  const [testResult, setTestResult] = useState<GitHubTestResult | null>(null);
  const [testing, startTesting] = useTransition();
  const [disconnecting, startDisconnecting] = useTransition();
  const [disconnectArmed, setDisconnectArmed] = useState(false);
  const [disconnectMsg, setDisconnectMsg] = useState<string | null>(null);
  const usernameRef = useRef<HTMLInputElement>(null);
  const tokenRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state.success) {
      const username = usernameRef.current?.value.trim() || summary.username;
      onChanged({
        username,
        connected: true,
        updatedAt: new Date().toISOString(),
      });
      router.refresh();
      onClose();
    }
  }, [state.success, onChanged, router, summary.username, onClose]);

  function handleTest() {
    setTestResult(null);
    startTesting(async () => {
      const result = await testGitHubAction(
        usernameRef.current?.value ?? '',
        tokenRef.current?.value ?? '',
      );
      setTestResult(result);
    });
  }

  function handleDisconnect() {
    if (!disconnectArmed) {
      setDisconnectArmed(true);
      return;
    }
    setDisconnectMsg(null);
    startDisconnecting(async () => {
      const result = await disconnectGitHubAction();
      if (result.error) {
        setDisconnectMsg(result.error);
      } else {
        onChanged({ username: summary.username, connected: false, updatedAt: null });
        router.refresh();
        onClose();
      }
      setDisconnectArmed(false);
    });
  }

  if (summary.connected) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 rounded-md border border-green/30 bg-green/10 px-3 py-2.5 text-sm text-green">
          <span className="h-2 w-2 shrink-0 rounded-full bg-green" aria-hidden />
          Connected as @{summary.username ?? 'unknown'}
        </div>
        <p className="text-[12.5px] leading-5 text-text-muted">
          The homepage is showing your pinned repos, contributions and activity. Nothing else to do
          here.
        </p>
        {disconnectMsg && (
          <p
            role="alert"
            className="rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-sm text-[#e0a458]"
          >
            {disconnectMsg}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleDisconnect}
            disabled={disconnecting}
            className={disconnectArmed ? 'text-[#ff7b72] hover:text-[#ff7b72]' : ''}
          >
            {disconnecting
              ? 'Removing…'
              : disconnectArmed
                ? 'Click again to confirm'
                : 'Disconnect'}
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={onClose} className="ml-auto">
            Close
          </Button>
        </div>
        <p className="text-[11.5px] leading-5 text-text-faint">
          Need to change username or token? Disconnect and connect again.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label
          htmlFor="github-username"
          className="mb-1.5 block text-[12px] font-medium text-text-muted"
        >
          GitHub username *
        </label>
        <Input
          id="github-username"
          name="username"
          ref={usernameRef}
          defaultValue={summary.username ?? ''}
          placeholder="tanmayjay"
          autoComplete="username"
        />
      </div>
      <div>
        <span className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-text-muted">
          <label htmlFor="github-token">Personal access token *</label>
          <span className="group/tip relative inline-flex">
            <button
              type="button"
              aria-label="What permissions does the token need?"
              aria-describedby="github-token-tip"
              className="flex h-4 w-4 cursor-help items-center justify-center rounded-full border border-border font-mono text-[10px] text-text-faint transition-colors hover:border-green/40 hover:text-green focus-visible:border-green focus-visible:text-green focus-visible:outline-none"
            >
              ?
            </button>
            <span
              role="tooltip"
              id="github-token-tip"
              className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 w-64 -translate-x-1/2 rounded-md border border-border bg-bg-raised p-3 text-left text-[11.5px] font-normal leading-5 text-text-muted opacity-0 shadow-xl transition-opacity group-hover/tip:opacity-100 group-focus-within/tip:opacity-100"
            >
              Use a <span className="text-text">fine-grained token</span> — read-only, no scopes
              needed. Set resource owner to yourself, repository access to{' '}
              <span className="text-text">All repositories</span> to include private repos (or{' '}
              <span className="text-text">Public Repositories</span> for public only), and leave all
              permissions at <span className="text-text">No access</span>.
            </span>
          </span>
        </span>
        <Input
          id="github-token"
          name="token"
          ref={tokenRef}
          type="password"
          placeholder="github_pat_…"
          autoComplete="new-password"
        />
        <p className="mt-1 text-[11.5px] leading-5 text-text-faint">
          Fine-grained PAT, read-only. It is encrypted with pgcrypto before storage and never shown
          again.{' '}
          <a
            href="https://github.com/settings/personal-access-tokens/new"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-text-muted"
          >
            Create one ↗
          </a>
        </p>
      </div>

      {testResult && (
        <p
          role="status"
          className={
            testResult.ok
              ? 'rounded-md border border-green/30 bg-green/10 px-3 py-2 text-[13px] text-green'
              : 'rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-[13px] text-[#e0a458]'
          }
        >
          {testResult.message}
        </p>
      )}
      {state.error && (
        <p
          role="alert"
          className="rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-sm text-[#e0a458]"
        >
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button type="submit" size="sm" disabled={isPending}>
          {isPending ? 'Saving…' : 'Connect'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleTest}
          disabled={testing || isPending}
        >
          {testing ? 'Testing…' : 'Test connection'}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onClose} className="ml-auto">
          Close
        </Button>
      </div>
    </form>
  );
}

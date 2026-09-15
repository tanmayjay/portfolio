'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { loginAction, type LoginState } from './actions';

const initialState: LoginState = { error: null };

export function LoginForm({
  redirectTo,
  pageError,
}: {
  redirectTo: string;
  pageError: string | null;
}) {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);
  const error = state.error ?? pageError;

  return (
    <form action={formAction} className="mt-8 flex flex-col gap-4">
      <input type="hidden" name="redirectTo" value={redirectTo} />

      <div>
        <label htmlFor="email" className="mb-1.5 block text-[12px] text-text-faint">
          Email
        </label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 block text-[12px] text-text-faint">
          Password
        </label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-[13px] text-[#e0a458]"
        >
          {error}
        </p>
      )}

      <Button type="submit" disabled={isPending} className="mt-1 w-full">
        {isPending ? 'Signing in…' : 'Sign in'}
      </Button>

      <Link
        href="/admin/reset-password"
        className="text-center text-[13px] text-text-faint transition-colors hover:text-text-muted"
      >
        Forgot password?
      </Link>
    </form>
  );
}

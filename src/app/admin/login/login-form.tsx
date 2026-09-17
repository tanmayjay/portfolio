'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';

import { loginAction, type LoginState } from './actions';

const initialState: LoginState = { error: null };

const FIELD_LABELS: Record<string, string> = {
  email: 'Email',
  password: 'Password',
};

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

      <FormErrorDialog error={error} issues={state.issues} fieldLabels={FIELD_LABELS} />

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

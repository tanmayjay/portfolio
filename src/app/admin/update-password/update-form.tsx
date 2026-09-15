'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { updatePasswordAction, type PasswordUpdateState } from './actions';

const initialState: PasswordUpdateState = { error: null };

export function UpdatePasswordForm() {
  const [state, formAction, isPending] = useActionState(updatePasswordAction, initialState);

  return (
    <form action={formAction} className="mt-8 flex flex-col gap-4">
      <div>
        <label htmlFor="password" className="mb-1.5 block text-[12px] text-text-faint">
          New password
        </label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
        />
      </div>

      <div>
        <label htmlFor="confirmPassword" className="mb-1.5 block text-[12px] text-text-faint">
          Confirm password
        </label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
        />
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-[13px] text-[#e0a458]"
        >
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={isPending} className="mt-1 w-full">
        {isPending ? 'Updating…' : 'Update password'}
      </Button>
    </form>
  );
}

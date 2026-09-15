'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { requestPasswordResetAction, type ResetRequestState } from './actions';

const initialState: ResetRequestState = { message: null };

export function ResetRequestForm() {
  const [state, formAction, isPending] = useActionState(requestPasswordResetAction, initialState);

  return (
    <form action={formAction} className="mt-8 flex flex-col gap-4">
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

      {state.message && (
        <p
          role="status"
          className="rounded-md border border-border bg-bg-raised px-3 py-2 text-[13px] text-text-muted"
        >
          {state.message}
        </p>
      )}

      <Button type="submit" disabled={isPending} className="mt-1 w-full">
        {isPending ? 'Sending…' : 'Send reset link'}
      </Button>
    </form>
  );
}

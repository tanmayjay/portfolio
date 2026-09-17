'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import { Input } from '@/components/ui/input';
import {
  requestAdminPasswordResetAction,
  type AdminResetLinkState,
  updateAdminPasswordAction,
  type AdminPasswordState,
} from './actions';

const PASSWORD_FIELD_LABELS: Record<string, string> = {
  currentPassword: 'Current password',
  password: 'New password',
  confirmPassword: 'Confirm password',
};

export function SettingsPasswordSection({ email }: { email: string }) {
  const [pwdState, pwdAction, isPwdPending] = useActionState<AdminPasswordState, FormData>(
    updateAdminPasswordAction,
    {
      error: null,
      success: null,
    },
  );
  const [resetState, resetAction, isResetPending] = useActionState<AdminResetLinkState, FormData>(
    requestAdminPasswordResetAction,
    { message: null },
  );

  return (
    <section className="rounded-xl border border-border bg-bg-card p-5 sm:p-6">
      <h2 className="font-display text-[15px] text-text">Security</h2>
      <p className="mt-1 text-[12.5px] text-text-muted">
        Change your admin password or send a reset link to{' '}
        <span className="font-mono text-text-faint">{email}</span>.
      </p>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <form
          action={pwdAction}
          className="space-y-3 rounded-lg border border-border bg-bg-raised p-4"
        >
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-text-faint">
            Change password
          </div>
          <div>
            <label
              htmlFor="settings-currentPassword"
              className="mb-1.5 block text-[12px] font-medium text-text-muted"
            >
              Current password *
            </label>
            <Input
              id="settings-currentPassword"
              name="currentPassword"
              type="password"
              required
              autoComplete="current-password"
            />
          </div>
          <div>
            <label
              htmlFor="settings-password"
              className="mb-1.5 block text-[12px] font-medium text-text-muted"
            >
              New password
            </label>
            <Input
              id="settings-password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>
          <div>
            <label
              htmlFor="settings-confirmPassword"
              className="mb-1.5 block text-[12px] font-medium text-text-muted"
            >
              Confirm password
            </label>
            <Input
              id="settings-confirmPassword"
              name="confirmPassword"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>
          <FormErrorDialog
            error={pwdState.error}
            issues={pwdState.issues}
            fieldLabels={PASSWORD_FIELD_LABELS}
          />
          {pwdState.success && (
            <p
              role="status"
              className="rounded-md border border-green/30 bg-green/10 px-3 py-2 text-sm text-green"
            >
              {pwdState.success}
            </p>
          )}
          <Button type="submit" size="sm" disabled={isPwdPending}>
            {isPwdPending ? 'Updating…' : 'Update password'}
          </Button>
          <p className="text-[11.5px] leading-5 text-text-faint">
            Minimum 8 characters. You will stay signed in.
          </p>
        </form>

        <form
          action={resetAction}
          className="space-y-3 rounded-lg border border-border bg-bg-raised p-4"
        >
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-text-faint">
            Reset via email
          </div>
          <p className="text-[13px] leading-6 text-text-muted">
            Send a password-reset link to your admin email. Useful if you want to rotate via the
            email flow.
          </p>
          {resetState.message && (
            <p
              role="status"
              className="rounded-md border border-border bg-bg-card px-3 py-2 text-[13px] text-text-muted"
            >
              {resetState.message}
            </p>
          )}
          <Button type="submit" variant="subtle" size="sm" disabled={isResetPending}>
            {isResetPending ? 'Sending…' : 'Send reset link'}
          </Button>
          <p className="text-[11.5px] leading-5 text-text-faint">
            Link expires after use and redirects to /admin/update-password.
          </p>
        </form>
      </div>
    </section>
  );
}

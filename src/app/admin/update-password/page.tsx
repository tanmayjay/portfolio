import { requireAuth } from '@/lib/auth/require-auth';

import { UpdatePasswordForm } from './update-form';

export default async function UpdatePasswordPage() {
  // Recovery link from email lands here via /auth/callback with a session.
  await requireAuth();

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="w-full max-w-[380px] rounded-[10px] border border-border bg-bg-card p-8">
        <div className="font-display text-[22px] text-text">Set new password</div>
        <p className="mt-1 text-[13.5px] text-text-muted">Minimum 8 characters.</p>
        <UpdatePasswordForm />
      </div>
    </div>
  );
}

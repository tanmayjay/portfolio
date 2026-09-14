import { requireAuth } from '@/lib/auth/require-auth';
import { getSiteName } from '@/lib/data/site-name';
import { AuthBrand } from '@/components/admin/auth-brand';

import { UpdatePasswordForm } from './update-form';

export default async function UpdatePasswordPage() {
  // Recovery link from email lands here via /auth/callback with a session.
  await requireAuth();
  const siteName = await getSiteName();

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 text-center">
          <AuthBrand siteName={siteName} />
        </div>
        <div className="rounded-xl border border-border bg-bg-card p-8 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.8)]">
          <div className="font-display text-[22px] text-text">
            Set new password
          </div>
          <p className="mt-1 text-[13.5px] text-text-muted">
            Minimum 8 characters.
          </p>
          <UpdatePasswordForm />
        </div>
      </div>
    </div>
  );
}

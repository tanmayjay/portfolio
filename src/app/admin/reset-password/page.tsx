import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth/get-current-user';
import { getSiteBrand } from '@/lib/data/site-name';
import { AuthBrand } from '@/components/admin/auth-brand';

import { ResetRequestForm } from './reset-form';

export default async function ResetPasswordPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect('/admin');
  }
  const { siteName, logoUrl } = await getSiteBrand();

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 text-center">
          <AuthBrand siteName={siteName} logoUrl={logoUrl} />
        </div>
        <div className="rounded-xl border border-border bg-bg-card p-8 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.8)]">
          <div className="font-display text-[22px] text-text">Reset password</div>
          <p className="mt-1 text-[13.5px] text-text-muted">
            Enter your admin email and we will send a sign-in link.
          </p>
          <ResetRequestForm />
          <Link
            href="/admin/login"
            className="mt-4 block text-center text-[13px] text-text-faint transition-colors hover:text-text-muted"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

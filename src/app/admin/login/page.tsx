import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth/get-current-user';

import { LoginForm } from './login-form';

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) {
    redirect('/admin');
  }

  const params = await searchParams;
  const redirectTo = params.redirect?.startsWith('/admin') ? params.redirect : '/admin';
  const pageError = params.error === 'callback'
    ? 'That link expired or is invalid. Sign in below or request a new reset link.'
    : null;

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="w-full max-w-[380px] rounded-[10px] border border-border bg-bg-card p-8">
        <div className="font-display text-[22px] text-text">Admin</div>
        <p className="mt-1 text-[13.5px] text-text-muted">Sign in to manage site content.</p>
        <LoginForm redirectTo={redirectTo} pageError={pageError} />
      </div>
    </div>
  );
}

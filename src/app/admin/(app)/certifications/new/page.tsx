import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';

import { createCertificationAction } from '../actions';
import { CertificationForm } from '../certification-form';

export default async function NewCertificationPage() {
  await requireAdmin();
  return (
    <div>
      <Link href="/admin/certifications" className="text-sm text-text-faint hover:text-text">
        ← Certifications
      </Link>
      <h1 className="mt-2 font-display text-xl text-text">New certification</h1>
      <CertificationForm action={createCertificationAction} />
    </div>
  );
}

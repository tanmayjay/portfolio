import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';

import { createServiceAction } from '../actions';
import { ServiceForm } from '../service-form';

export default async function NewServicePage() {
  await requireAdmin();
  return (
    <div>
      <Link href="/admin/services" className="text-sm text-text-faint hover:text-text">← Services</Link>
      <h1 className="mt-2 font-display text-xl text-text">New service</h1>
      <ServiceForm action={createServiceAction} />
    </div>
  );
}

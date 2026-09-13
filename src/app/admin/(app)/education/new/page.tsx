import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';

import { createEducationAction } from '../actions';
import { EducationForm } from '../education-form';

export default async function NewEducationPage() {
  await requireAdmin();
  return (
    <div>
      <Link href="/admin/education" className="text-sm text-text-faint hover:text-text">← Education</Link>
      <h1 className="mt-2 font-display text-xl text-text">New education</h1>
      <EducationForm action={createEducationAction} />
    </div>
  );
}

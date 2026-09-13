import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';

import { createExperienceAction } from '../actions';
import { ExperienceForm } from '../experience-form';

export default async function NewExperiencePage() {
  await requireAdmin();

  return (
    <div>
      <Link href="/admin/experience" className="text-[13px] text-text-faint hover:text-text">
        ← Experience
      </Link>
      <h1 className="mt-2 font-display text-[20px] text-text">New experience</h1>
      <ExperienceForm action={createExperienceAction} />
    </div>
  );
}

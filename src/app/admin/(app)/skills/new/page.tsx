import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';

import { createSkillAction } from '../actions';
import { SkillForm } from '../skill-form';

export default async function NewSkillPage() {
  await requireAdmin();
  return (
    <div>
      <Link href="/admin/skills" className="text-sm text-text-faint hover:text-text">← Skills</Link>
      <h1 className="mt-2 font-display text-xl text-text">New skill</h1>
      <SkillForm action={createSkillAction} />
    </div>
  );
}

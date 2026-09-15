import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { getSkillCategories } from '@/lib/data/skill-categories';

import { updateSkillAction } from '../../actions';
import { SkillForm } from '../../skill-form';

export default async function EditSkillPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();
  const [{ data }, categories] = await Promise.all([
    supabase.from('skills').select('*').eq('id', id).maybeSingle(),
    getSkillCategories(),
  ]);
  if (!data) notFound();
  return (
    <div>
      <Link href="/admin/skills" className="text-sm text-text-faint hover:text-text">
        ← Skills
      </Link>
      <h1 className="mt-2 font-display text-xl text-text">Edit skill</h1>
      <SkillForm skill={data} categories={categories} action={updateSkillAction.bind(null, id)} />
    </div>
  );
}

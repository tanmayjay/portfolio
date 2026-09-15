import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { getSkills } from '@/lib/data/skills';

import { updateEducationAction } from '../../actions';
import { EducationForm } from '../../education-form';

export default async function EditEducationPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();
  const [{ data }, skills, { data: educationSkills }] = await Promise.all([
    supabase.from('education').select('*').eq('id', id).maybeSingle(),
    getSkills(),
    supabase.from('education_skills').select('skill_id').eq('education_id', id),
  ]);
  if (!data) notFound();
  return (
    <div>
      <Link href="/admin/education" className="text-sm text-text-faint hover:text-text">
        ← Education
      </Link>
      <h1 className="mt-2 font-display text-xl text-text">Edit education</h1>
      <EducationForm
        education={data}
        skills={skills}
        initialSkillIds={(educationSkills ?? []).map((r) => r.skill_id)}
        action={updateEducationAction.bind(null, id)}
      />
    </div>
  );
}

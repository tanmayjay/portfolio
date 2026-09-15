import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { getSkills } from '@/lib/data/skills';

import { updateExperienceAction } from '../../actions';
import { ExperienceForm } from '../../experience-form';

export default async function EditExperiencePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();
  const [{ data }, skills, { data: experienceSkills }] = await Promise.all([
    supabase.from('experiences').select('*').eq('id', id).maybeSingle(),
    getSkills(),
    supabase.from('experience_skills').select('skill_id').eq('experience_id', id),
  ]);
  if (!data) notFound();

  return (
    <div>
      <Link href="/admin/experience" className="text-[13px] text-text-faint hover:text-text">
        ← Experience
      </Link>
      <h1 className="mt-2 font-display text-[20px] text-text">Edit experience</h1>
      <p className="mt-1 text-[13px] text-text-muted">
        {data.company} — {data.position}
      </p>
      <ExperienceForm
        experience={data}
        skills={skills}
        initialSkillIds={(experienceSkills ?? []).map((r) => r.skill_id)}
        action={updateExperienceAction.bind(null, id)}
      />
    </div>
  );
}

import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { getSkills } from '@/lib/data/skills';

import { updateProjectAction } from '../../actions';
import { ProjectForm } from '../../project-form';

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();
  const [{ data }, skills, { data: projectSkills }] = await Promise.all([
    supabase.from('projects').select('*').eq('id', id).maybeSingle(),
    getSkills(),
    supabase.from('project_skills').select('skill_id').eq('project_id', id),
  ]);
  if (!data) notFound();
  return (
    <div>
      <Link href="/admin/projects" className="text-sm text-text-faint hover:text-text">
        ← Projects
      </Link>
      <h1 className="mt-2 font-display text-xl text-text">Edit project</h1>
      <p className="mt-1 text-sm text-text-muted">
        {data.title} · {data.slug}
      </p>
      <ProjectForm
        project={data}
        skills={skills}
        initialSkillIds={(projectSkills ?? []).map((r) => r.skill_id)}
        action={updateProjectAction.bind(null, id)}
      />
    </div>
  );
}

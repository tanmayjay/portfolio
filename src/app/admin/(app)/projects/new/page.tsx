import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';
import { getSkills } from '@/lib/data/skills';

import { createProjectAction } from '../actions';
import { ProjectForm } from '../project-form';

export default async function NewProjectPage() {
  await requireAdmin();
  const skills = await getSkills();
  return (
    <div>
      <Link href="/admin/projects" className="text-sm text-text-faint hover:text-text">
        ← Projects
      </Link>
      <h1 className="mt-2 font-display text-xl text-text">New project</h1>
      <ProjectForm skills={skills} action={createProjectAction} />
    </div>
  );
}

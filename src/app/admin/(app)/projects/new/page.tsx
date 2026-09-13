import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';

import { createProjectAction } from '../actions';
import { ProjectForm } from '../project-form';

export default async function NewProjectPage() {
  await requireAdmin();
  return (
    <div>
      <Link href="/admin/projects" className="text-sm text-text-faint hover:text-text">← Projects</Link>
      <h1 className="mt-2 font-display text-xl text-text">New project</h1>
      <ProjectForm action={createProjectAction} />
    </div>
  );
}

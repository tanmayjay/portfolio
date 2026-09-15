import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';

import { createTagAction } from '../../categories/actions';
import { TagForm } from '../../categories/tag-form';

export default async function NewTagPage() {
  await requireAdmin();
  return (
    <div>
      <Link href="/admin/categories" className="text-sm text-text-faint hover:text-text">
        ← Tags
      </Link>
      <h1 className="mt-2 font-display text-xl text-text">New tag</h1>
      <TagForm action={createTagAction} />
    </div>
  );
}

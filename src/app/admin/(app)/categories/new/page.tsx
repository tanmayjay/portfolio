import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';

import { createCategoryAction } from '../actions';
import { CategoryForm } from '../category-form';

export default async function NewCategoryPage() {
  await requireAdmin();
  return (
    <div>
      <Link href="/admin/categories" className="text-sm text-text-faint hover:text-text">
        ← Categories
      </Link>
      <h1 className="mt-2 font-display text-xl text-text">New category</h1>
      <CategoryForm action={createCategoryAction} />
    </div>
  );
}

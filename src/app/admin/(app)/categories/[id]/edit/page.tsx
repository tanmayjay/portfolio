import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';

import { updateCategoryAction } from '../../actions';
import { CategoryForm } from '../../category-form';

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('categories').select('*').eq('id', id).maybeSingle();
  if (!data) notFound();
  return (
    <div>
      <Link href="/admin/categories" className="text-sm text-text-faint hover:text-text">
        ← Categories
      </Link>
      <h1 className="mt-2 font-display text-xl text-text">Edit category</h1>
      <CategoryForm category={data} action={updateCategoryAction.bind(null, id)} />
    </div>
  );
}

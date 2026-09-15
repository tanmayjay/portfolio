import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';

import { updateTagAction } from '../../../categories/actions';
import { TagForm } from '../../../categories/tag-form';

export default async function EditTagPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('tags').select('*').eq('id', id).maybeSingle();
  if (!data) notFound();
  return (
    <div>
      <Link href="/admin/categories" className="text-sm text-text-faint hover:text-text">
        ← Tags
      </Link>
      <h1 className="mt-2 font-display text-xl text-text">Edit tag</h1>
      <TagForm tag={data} action={updateTagAction.bind(null, id)} />
    </div>
  );
}

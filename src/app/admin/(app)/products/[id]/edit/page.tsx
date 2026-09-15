import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';

import { updateProductAction } from '../../actions';
import { ProductForm } from '../../product-form';

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
  if (!data) notFound();
  return (
    <div>
      <Link href="/admin/products" className="text-sm text-text-faint hover:text-text">
        ← Products
      </Link>
      <h1 className="mt-2 font-display text-xl text-text">Edit product</h1>
      <p className="mt-1 text-sm text-text-muted">
        {data.title} · {data.slug}
      </p>
      <ProductForm product={data} action={updateProductAction.bind(null, id)} />
    </div>
  );
}

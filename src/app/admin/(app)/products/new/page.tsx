import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';

import { createProductAction } from '../actions';
import { ProductForm } from '../product-form';

export default async function NewProductPage() {
  await requireAdmin();
  return (
    <div>
      <Link href="/admin/products" className="text-sm text-text-faint hover:text-text">
        ← Products
      </Link>
      <h1 className="mt-2 font-display text-xl text-text">New product</h1>
      <ProductForm action={createProductAction} />
    </div>
  );
}

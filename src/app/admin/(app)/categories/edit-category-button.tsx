'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import type { Category } from '@/lib/data/categories';
import type { FormErrorState } from '@/lib/validation/form-error';

import { CategoryForm } from './category-form';
import { TaxonomyDialog } from './taxonomy-dialog';

/** Row-level Edit — opens the form in a modal, refreshes the table on save. */
export function EditCategoryButton({
  category,
  save,
}: {
  category: Category;
  save: (prevState: FormErrorState, formData: FormData) => Promise<FormErrorState>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="cursor-pointer rounded-md px-2 py-1 text-xs text-text-faint transition-colors hover:bg-bg-raised hover:text-text"
      >
        Edit
      </button>
      <TaxonomyDialog
        title={`Edit category — ${category.name}`}
        open={open}
        onClose={() => setOpen(false)}
      >
        <CategoryForm
          category={category}
          action={save}
          onSuccess={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      </TaxonomyDialog>
    </>
  );
}

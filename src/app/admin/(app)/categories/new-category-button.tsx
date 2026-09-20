'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';

import { createCategoryModalAction } from './actions';
import { CategoryForm } from './category-form';
import { TaxonomyDialog } from './taxonomy-dialog';

/** Header "+ New category" — opens the form in a modal, refreshes the table on save. */
export function NewCategoryButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
        + New category
      </Button>
      <TaxonomyDialog title="New category" open={open} onClose={() => setOpen(false)}>
        <CategoryForm
          action={createCategoryModalAction}
          onSuccess={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      </TaxonomyDialog>
    </>
  );
}

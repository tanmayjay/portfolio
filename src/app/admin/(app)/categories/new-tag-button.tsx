'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';

import { createTagModalAction } from './actions';
import { TagForm } from './tag-form';
import { TaxonomyDialog } from './taxonomy-dialog';

/** Header "+ New tag" — opens the form in a modal, refreshes the table on save. */
export function NewTagButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
        + New tag
      </Button>
      <TaxonomyDialog title="New tag" open={open} onClose={() => setOpen(false)}>
        <TagForm
          action={createTagModalAction}
          onSuccess={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      </TaxonomyDialog>
    </>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import type { Tag } from '@/lib/data/tags';
import type { FormErrorState } from '@/lib/validation/form-error';

import { TagForm } from './tag-form';
import { TaxonomyDialog } from './taxonomy-dialog';

/** Row-level Edit — opens the form in a modal, refreshes the table on save. */
export function EditTagButton({
  tag,
  save,
}: {
  tag: Tag;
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
      <TaxonomyDialog title={`Edit tag — ${tag.name}`} open={open} onClose={() => setOpen(false)}>
        <TagForm
          tag={tag}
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

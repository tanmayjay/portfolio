'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';

import { createSkillModalAction } from './actions';
import { SkillDialog } from './skill-dialog';
import { SkillForm } from './skill-form';

/** Header "+ New skill" — opens the form in a modal, refreshes the table on save. */
export function NewSkillButton({ categories }: { categories: { slug: string; label: string }[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
        + New skill
      </Button>
      <SkillDialog title="New skill" open={open} onClose={() => setOpen(false)}>
        <SkillForm
          categories={categories}
          action={createSkillModalAction}
          onSuccess={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      </SkillDialog>
    </>
  );
}

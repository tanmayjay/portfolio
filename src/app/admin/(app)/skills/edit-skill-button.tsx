'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import type { Skill } from '@/lib/data/skills';
import type { FormErrorState } from '@/lib/validation/form-error';

import { SkillDialog } from './skill-dialog';
import { SkillForm } from './skill-form';

/** Row-level Edit — opens the form in a modal, refreshes the table on save. */
export function EditSkillButton({
  skill,
  categories,
  save,
}: {
  skill: Skill;
  categories: { slug: string; label: string }[];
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
      <SkillDialog title={`Edit skill — ${skill.name}`} open={open} onClose={() => setOpen(false)}>
        <SkillForm
          skill={skill}
          categories={categories}
          action={save}
          onSuccess={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      </SkillDialog>
    </>
  );
}

'use client';

import { useActionState, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import { slugify } from '@/lib/utils/slug';
import type { FormErrorState } from '@/lib/validation/form-error';
import type { Tag } from '@/lib/data/tags';

type State = FormErrorState;

const FIELD_LABELS: Record<string, string> = {
  name: 'Name',
  slug: 'Slug',
};

export function TagForm({
  tag,
  action,
  onSuccess,
}: {
  tag?: Tag | null;
  action: (prevState: State, formData: FormData) => Promise<State>;
  /** Fired after a clean save (no error) — modals use it to close + refresh. */
  onSuccess?: () => void;
}) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  const submittedRef = useRef(false);
  useEffect(() => {
    if (!isPending && submittedRef.current) {
      submittedRef.current = false;
      if (!state.error) onSuccess?.();
    }
  }, [isPending, state, onSuccess]);
  const [name, setName] = useState(tag?.name ?? '');
  const [slug, setSlug] = useState(tag?.slug ?? '');

  function onNameChange(v: string) {
    setName(v);
    if (!tag) setSlug(slugify(v));
  }

  return (
    <form
      action={formAction}
      onSubmit={() => {
        submittedRef.current = true;
      }}
      className="mt-6 max-w-[480px] space-y-4"
    >
      <div>
        <label htmlFor="name" className="mb-1 block text-xs text-text-faint">
          Name *
        </label>
        <Input
          id="name"
          name="name"
          required
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor="slug" className="mb-1 block text-xs text-text-faint">
          Slug *
        </label>
        <Input
          id="slug"
          name="slug"
          required
          value={slug}
          onChange={(e) => setSlug(slugify(e.target.value))}
        />
      </div>
      <FormErrorDialog error={state.error} issues={state.issues} fieldLabels={FIELD_LABELS} />
      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving…' : tag ? 'Save changes' : 'Create tag'}
      </Button>
    </form>
  );
}

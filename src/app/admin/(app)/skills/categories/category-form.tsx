'use client';

import { useActionState, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import { slugify } from '@/lib/utils/slug';
import type { FormErrorState } from '@/lib/validation/form-error';

type State = FormErrorState;

const FIELD_LABELS: Record<string, string> = {
  label: 'Label',
  slug: 'Slug',
  display_order: 'Order',
};

export function SkillCategoryForm({
  action,
}: {
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  const [label, setLabel] = useState('');
  const [slug, setSlug] = useState('');

  return (
    <form
      action={formAction}
      className="mt-6 space-y-3 rounded-[10px] border border-border bg-bg-card p-4"
      onSubmit={() => {
        setLabel('');
        setSlug('');
      }}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="cat-label" className="mb-1 block text-xs text-text-faint">
            Label *
          </label>
          <Input
            id="cat-label"
            name="label"
            required
            value={label}
            onChange={(e) => {
              setLabel(e.target.value);
              setSlug((prev) => (prev ? prev : slugify(e.target.value)));
            }}
            placeholder="WordPress"
          />
        </div>
        <div>
          <label htmlFor="cat-slug" className="mb-1 block text-xs text-text-faint">
            Slug *
          </label>
          <Input
            id="cat-slug"
            name="slug"
            required
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            placeholder="wordpress"
          />
        </div>
        <div>
          <label htmlFor="cat-order" className="mb-1 block text-xs text-text-faint">
            Order
          </label>
          <Input
            id="cat-order"
            name="display_order"
            type="number"
            min={0}
            defaultValue="0"
            className="max-w-[120px]"
          />
        </div>
      </div>
      <FormErrorDialog error={state.error} issues={state.issues} fieldLabels={FIELD_LABELS} />
      <Button type="submit" size="sm" disabled={isPending}>
        {isPending ? 'Adding…' : 'Add category'}
      </Button>
    </form>
  );
}

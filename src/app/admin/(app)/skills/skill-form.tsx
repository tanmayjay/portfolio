'use client';

import { useActionState, useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import type { Skill } from '@/lib/data/skills';
import type { FormErrorState } from '@/lib/validation/form-error';

type State = FormErrorState;

const FIELD_LABELS: Record<string, string> = {
  name: 'Name',
  category: 'Category',
  icon: 'Icon',
  years_experience: 'Years',
  description: 'Description',
  display_order: 'Display order',
  is_featured: 'Featured',
};

export function SkillForm({
  skill,
  categories,
  action,
  onSuccess,
}: {
  skill?: Skill | null;
  categories: { slug: string; label: string }[];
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
  return (
    <form
      action={formAction}
      onSubmit={() => {
        submittedRef.current = true;
      }}
      className="mt-6 max-w-[640px] space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1 block text-xs text-text-faint">
            Name *
          </label>
          <Input id="name" name="name" required defaultValue={skill?.name ?? ''} />
        </div>
        <div>
          <label htmlFor="category" className="mb-1 block text-xs text-text-faint">
            Category *
          </label>
          <Select
            id="category"
            name="category"
            defaultValue={skill?.category ?? categories[0]?.slug ?? ''}
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="icon" className="mb-1 block text-xs text-text-faint">
            Icon
          </label>
          <Input
            id="icon"
            name="icon"
            placeholder="URL, emoji, or short text — shown before the name"
            defaultValue={skill?.icon ?? ''}
          />
          <p className="mt-1 text-xs text-text-faint">
            Optional. If set, appears on the frontend pill and in its tooltip.
          </p>
        </div>
        <div>
          <label htmlFor="years_experience" className="mb-1 block text-xs text-text-faint">
            Years
          </label>
          <Input
            id="years_experience"
            name="years_experience"
            type="number"
            step="0.1"
            defaultValue={skill?.years_experience != null ? String(skill.years_experience) : ''}
          />
        </div>
      </div>
      <div>
        <label htmlFor="description" className="mb-1 block text-xs text-text-faint">
          Description
        </label>
        <Textarea
          id="description"
          name="description"
          rows={2}
          placeholder="One-liner for the tooltip — e.g. Day-to-day driver for cache layer and query tuning"
          defaultValue={(skill as { description?: string | null })?.description ?? ''}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="display_order" className="mb-1 block text-xs text-text-faint">
            Display order
          </label>
          <Input
            id="display_order"
            name="display_order"
            type="number"
            min={0}
            defaultValue={String(skill?.display_order ?? 0)}
            className="max-w-[120px]"
          />
        </div>
        <div className="flex items-end gap-2 pb-2">
          <input
            type="checkbox"
            id="is_featured"
            name="is_featured"
            defaultChecked={skill?.is_featured ?? false}
            className="h-4 w-4"
          />
          <label htmlFor="is_featured" className="text-sm text-text-muted">
            Featured
          </label>
        </div>
      </div>
      <FormErrorDialog error={state.error} issues={state.issues} fieldLabels={FIELD_LABELS} />
      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving…' : skill ? 'Save changes' : 'Create skill'}
      </Button>
    </form>
  );
}

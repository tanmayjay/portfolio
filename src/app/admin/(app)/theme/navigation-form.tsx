'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import type { FormErrorState } from '@/lib/validation/form-error';

type State = FormErrorState;

const FIELD_LABELS: Record<string, string> = {
  label: 'Label',
  href: 'Href',
  item_type: 'Type',
  is_visible: 'Visible',
  open_in_new_tab: 'New tab',
};

export function NavigationForm({
  item,
  action,
}: {
  item?: {
    label: string;
    href: string;
    item_type: string;
    is_visible: boolean;
    open_in_new_tab: boolean;
  } | null;
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  return (
    <form
      action={formAction}
      className="mt-4 space-y-3 rounded-[10px] border border-border bg-bg-card p-4"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="label" className="mb-1 block text-xs text-text-faint">
            Label *
          </label>
          <Input id="label" name="label" required defaultValue={item?.label ?? ''} />
        </div>
        <div>
          <label htmlFor="href" className="mb-1 block text-xs text-text-faint">
            Href *
          </label>
          <Input
            id="href"
            name="href"
            required
            placeholder="#about or /blog"
            defaultValue={item?.href ?? ''}
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="item_type" className="mb-1 block text-xs text-text-faint">
            Type
          </label>
          <Select id="item_type" name="item_type" defaultValue={item?.item_type ?? 'route'}>
            <option value="route">route</option>
            <option value="anchor">anchor</option>
            <option value="external">external</option>
          </Select>
        </div>
        <div className="flex gap-4 pt-5">
          <label className="flex items-center gap-2 text-xs text-text-muted">
            <input
              type="checkbox"
              name="is_visible"
              defaultChecked={item?.is_visible ?? true}
              className="h-4 w-4"
            />{' '}
            Visible
          </label>
          <label className="flex items-center gap-2 text-xs text-text-muted">
            <input
              type="checkbox"
              name="open_in_new_tab"
              defaultChecked={item?.open_in_new_tab ?? false}
              className="h-4 w-4"
            />{' '}
            New tab
          </label>
        </div>
      </div>
      <FormErrorDialog error={state.error} issues={state.issues} fieldLabels={FIELD_LABELS} />
      <Button type="submit" size="sm" disabled={isPending}>
        {isPending ? 'Saving…' : item ? 'Save' : 'Create'}
      </Button>
    </form>
  );
}

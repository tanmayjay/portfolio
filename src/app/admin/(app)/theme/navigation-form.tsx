'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

type State = { error: string | null };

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
      className="mt-4 max-w-[640px] space-y-3 rounded-[10px] border border-border bg-bg-card p-4"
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
      {state.error && (
        <p
          role="alert"
          className="rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-sm text-[#e0a458]"
        >
          {state.error}
        </p>
      )}
      <Button type="submit" size="sm" disabled={isPending}>
        {isPending ? 'Saving…' : item ? 'Save' : 'Create'}
      </Button>
    </form>
  );
}

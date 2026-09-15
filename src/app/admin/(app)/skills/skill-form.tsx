'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { Skill } from '@/lib/data/skills';

type State = { error: string | null };

export function SkillForm({
  skill,
  action,
}: {
  skill?: Skill | null;
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  return (
    <form action={formAction} className="mt-6 max-w-[640px] space-y-4">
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
          <Select id="category" name="category" defaultValue={skill?.category ?? 'backend'}>
            <option value="languages">Languages</option>
            <option value="frontend">Frontend</option>
            <option value="backend">Backend</option>
            <option value="wordpress">WordPress</option>
            <option value="databases">Databases</option>
            <option value="architecture">Architecture</option>
            <option value="integration">Integration</option>
            <option value="performance">Performance</option>
            <option value="testing">Testing</option>
            <option value="devops">DevOps</option>
            <option value="ai">AI</option>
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
      {state.error && (
        <p
          role="alert"
          className="rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-sm text-[#e0a458]"
        >
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving…' : skill ? 'Save changes' : 'Create skill'}
      </Button>
    </form>
  );
}

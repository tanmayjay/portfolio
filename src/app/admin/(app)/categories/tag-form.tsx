'use client';

import { useActionState, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { slugify } from '@/lib/utils/slug';
import type { Tag } from '@/lib/data/tags';

type State = { error: string | null };

export function TagForm({
  tag,
  action,
}: {
  tag?: Tag | null;
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  const [name, setName] = useState(tag?.name ?? '');
  const [slug, setSlug] = useState(tag?.slug ?? '');

  function onNameChange(v: string) {
    setName(v);
    if (!tag) setSlug(slugify(v));
  }

  return (
    <form action={formAction} className="mt-6 max-w-[480px] space-y-4">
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
      {state.error && (
        <p
          role="alert"
          className="rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-sm text-[#e0a458]"
        >
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving…' : tag ? 'Save changes' : 'Create tag'}
      </Button>
    </form>
  );
}

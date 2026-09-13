'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type State = { error: string | null };

export function ThemeForm({ theme, action }: { theme: Record<string, string> | null; action: (prevState: State, formData: FormData) => Promise<State> }) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  return (
    <form action={formAction} className="mt-6 max-w-[640px] space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="bg_base" className="mb-1 block text-xs text-text-faint">BG base</label>
          <Input id="bg_base" name="bg_base" type="color" defaultValue={theme?.bg_base ?? '#121214'} />
        </div>
        <div>
          <label htmlFor="cta_green" className="mb-1 block text-xs text-text-faint">CTA green (locked to green hue)</label>
          <Input id="cta_green" name="cta_green" type="color" defaultValue={theme?.cta_green ?? '#3ecf76'} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="accent_about" className="mb-1 block text-xs text-text-faint">Accent About</label>
          <Input id="accent_about" name="accent_about" type="color" defaultValue={theme?.accent_about ?? '#7d9c8a'} />
        </div>
        <div>
          <label htmlFor="accent_experience" className="mb-1 block text-xs text-text-faint">Accent Experience</label>
          <Input id="accent_experience" name="accent_experience" type="color" defaultValue={theme?.accent_experience ?? '#e0a458'} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="accent_services" className="mb-1 block text-xs text-text-faint">Accent Services</label>
          <Input id="accent_services" name="accent_services" type="color" defaultValue={theme?.accent_services ?? '#6c8ee0'} />
        </div>
        <div>
          <label htmlFor="accent_products" className="mb-1 block text-xs text-text-faint">Accent Products</label>
          <Input id="accent_products" name="accent_products" type="color" defaultValue={theme?.accent_products ?? '#c97fd1'} />
        </div>
      </div>
      <div>
        <label htmlFor="accent_blog" className="mb-1 block text-xs text-text-faint">Accent Blog</label>
        <Input id="accent_blog" name="accent_blog" type="color" defaultValue={theme?.accent_blog ?? '#5fb8c9'} />
      </div>
      {state.error && <p role="alert" className="rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-sm text-[#e0a458]">{state.error}</p>}
      <Button type="submit" disabled={isPending}>{isPending ? 'Saving…' : 'Save theme'}</Button>
    </form>
  );
}

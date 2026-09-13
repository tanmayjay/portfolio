'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Tables } from '@/types/database';

type Site = Tables<'site_settings'>;
type State = { error: string | null };

export function SiteForm({ site, action }: { site?: Site | null; action: (prevState: State, formData: FormData) => Promise<State> }) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  return (
    <form action={formAction} className="mt-6 max-w-[640px] space-y-4">
      <div>
        <label htmlFor="site_name" className="mb-1 block text-xs text-text-faint">Site name *</label>
        <Input id="site_name" name="site_name" required defaultValue={site?.site_name ?? ''} />
      </div>
      <div>
        <label htmlFor="site_description" className="mb-1 block text-xs text-text-faint">Site description</label>
        <Textarea id="site_description" name="site_description" rows={2} defaultValue={site?.site_description ?? ''} />
      </div>
      <div>
        <label htmlFor="default_seo_title" className="mb-1 block text-xs text-text-faint">Default SEO title</label>
        <Input id="default_seo_title" name="default_seo_title" defaultValue={site?.default_seo_title ?? ''} />
      </div>
      <div>
        <label htmlFor="default_seo_description" className="mb-1 block text-xs text-text-faint">Default SEO description</label>
        <Textarea id="default_seo_description" name="default_seo_description" rows={2} defaultValue={site?.default_seo_description ?? ''} />
      </div>
      <div>
        <label htmlFor="default_og_image_url" className="mb-1 block text-xs text-text-faint">Default OG image URL</label>
        <Input id="default_og_image_url" name="default_og_image_url" type="url" defaultValue={site?.default_og_image_url ?? ''} />
      </div>
      <div>
        <label htmlFor="favicon_url" className="mb-1 block text-xs text-text-faint">Favicon URL</label>
        <Input id="favicon_url" name="favicon_url" type="url" defaultValue={site?.favicon_url ?? ''} />
      </div>
      {state.error && <p role="alert" className="rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-sm text-[#e0a458]">{state.error}</p>}
      <Button type="submit" disabled={isPending}>{isPending ? 'Saving…' : 'Save site settings'}</Button>
    </form>
  );
}

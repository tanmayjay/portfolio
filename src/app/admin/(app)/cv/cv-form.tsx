'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Tables } from '@/types/database';

type Cv = Tables<'cv_settings'>;
type State = { error: string | null };

export function CvForm({ cv, action }: { cv?: Cv | null; action: (prevState: State, formData: FormData) => Promise<State> }) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  return (
    <form action={formAction} className="mt-6 max-w-[640px] space-y-4">
      <div>
        <label htmlFor="title" className="mb-1 block text-xs text-text-faint">Title *</label>
        <Input id="title" name="title" required defaultValue={cv?.title ?? ''} />
      </div>
      <div>
        <label htmlFor="subtitle" className="mb-1 block text-xs text-text-faint">Subtitle</label>
        <Input id="subtitle" name="subtitle" defaultValue={cv?.subtitle ?? ''} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pdf_url" className="mb-1 block text-xs text-text-faint">PDF URL</label>
          <Input id="pdf_url" name="pdf_url" type="url" defaultValue={cv?.pdf_url ?? ''} placeholder="https://… or leave blank if using storage path" />
        </div>
        <div>
          <label htmlFor="pdf_storage_path" className="mb-1 block text-xs text-text-faint">Storage path</label>
          <Input id="pdf_storage_path" name="pdf_storage_path" placeholder="documents/cv/cv.pdf" defaultValue={cv?.pdf_storage_path ?? ''} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="seo_title" className="mb-1 block text-xs text-text-faint">SEO title</label>
          <Input id="seo_title" name="seo_title" defaultValue={cv?.seo_title ?? ''} />
        </div>
        <div>
          <label htmlFor="seo_description" className="mb-1 block text-xs text-text-faint">SEO description</label>
          <Textarea id="seo_description" name="seo_description" rows={2} defaultValue={cv?.seo_description ?? ''} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input type="checkbox" id="is_indexable" name="is_indexable" defaultChecked={cv?.is_indexable ?? true} className="h-4 w-4" />
        <label htmlFor="is_indexable" className="text-sm text-text-muted">Indexable (allow search engines)</label>
      </div>
      {state.error && <p role="alert" className="rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-sm text-[#e0a458]">{state.error}</p>}
      <Button type="submit" disabled={isPending}>{isPending ? 'Saving…' : 'Save CV settings'}</Button>
      <p className="text-xs text-text-faint">PDF: upload to Storage documents bucket via /admin/media, then paste path or URL here. is_indexable controls robots noindex.</p>
    </form>
  );
}

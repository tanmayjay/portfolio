'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { FileField } from '@/components/admin/file-field';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { FormErrorState } from '@/lib/validation/form-error';
import type { Tables } from '@/types/database';

type Cv = Tables<'cv_settings'>;
type State = FormErrorState;

const FIELD_LABELS: Record<string, string> = {
  title: 'Title',
  subtitle: 'Subtitle',
  professional_summary: 'Professional summary',
  pdf_url: 'PDF URL',
  pdf_storage_path: 'PDF file',
  seo_title: 'SEO title',
  seo_description: 'SEO description',
  is_indexable: 'Indexable (allow search engines)',
};

export function CvForm({
  cv,
  action,
}: {
  cv?: Cv | null;
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  return (
    <form action={formAction} className="mt-6 max-w-[640px] space-y-4">
      <div>
        <label htmlFor="title" className="mb-1 block text-xs text-text-faint">
          Title *
        </label>
        <Input id="title" name="title" required defaultValue={cv?.title ?? ''} />
      </div>
      <div>
        <label htmlFor="subtitle" className="mb-1 block text-xs text-text-faint">
          Subtitle
        </label>
        <Input id="subtitle" name="subtitle" defaultValue={cv?.subtitle ?? ''} />
      </div>
      <div>
        <label htmlFor="professional_summary" className="mb-1 block text-xs text-text-faint">
          Professional summary
        </label>
        <Textarea
          id="professional_summary"
          name="professional_summary"
          rows={4}
          placeholder="Two or three sentences shown at the top of the CV page, before Experience."
          defaultValue={cv?.professional_summary ?? ''}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pdf_url" className="mb-1 block text-xs text-text-faint">
            PDF URL
          </label>
          <Input
            id="pdf_url"
            name="pdf_url"
            type="url"
            defaultValue={cv?.pdf_url ?? ''}
            placeholder="https://… (external fallback, optional)"
          />
          <p className="mt-1 text-xs text-text-faint">
            Only needed when hosting the PDF outside Storage.
          </p>
        </div>
        <FileField
          bucket="documents"
          pathPrefix="cv"
          name="pdf_storage_path"
          label="PDF file"
          defaultPath={cv?.pdf_storage_path ?? null}
          hint="Uploads to the private documents bucket — served via signed URL."
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="seo_title" className="mb-1 block text-xs text-text-faint">
            SEO title
          </label>
          <Input id="seo_title" name="seo_title" defaultValue={cv?.seo_title ?? ''} />
        </div>
        <div>
          <label htmlFor="seo_description" className="mb-1 block text-xs text-text-faint">
            SEO description
          </label>
          <Textarea
            id="seo_description"
            name="seo_description"
            rows={2}
            defaultValue={cv?.seo_description ?? ''}
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="is_indexable"
          name="is_indexable"
          defaultChecked={cv?.is_indexable ?? true}
          className="h-4 w-4"
        />
        <label htmlFor="is_indexable" className="text-sm text-text-muted">
          Indexable (allow search engines)
        </label>
      </div>
      <FormErrorDialog error={state.error} issues={state.issues} fieldLabels={FIELD_LABELS} />
      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving…' : 'Save CV settings'}
      </Button>
      <p className="text-xs text-text-faint">is_indexable controls robots noindex.</p>
    </form>
  );
}

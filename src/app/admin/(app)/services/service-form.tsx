'use client';

import { useActionState, useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import { ImageField } from '@/components/admin/image-field';
import { SkillPicker } from '@/components/admin/skill-picker';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { slugify } from '@/lib/utils/slug';
import type { Service } from '@/lib/data/services';
import type { FormErrorState } from '@/lib/validation/form-error';

type State = FormErrorState;

const FIELD_LABELS: Record<string, string> = {
  title: 'Title',
  slug: 'Slug',
  card_filename: 'Card filename',
  description: 'Description',
  image_url: 'Cover image',
  show_image: 'Show cover image on card',
  cta_label: 'CTA label',
  cta_url: 'CTA URL',
  display_order: 'Display order',
  is_featured: 'Featured',
  is_visible: 'Visible',
  skill_ids: 'Skills',
};

export function ServiceForm({
  service,
  skills,
  initialSkillIds,
  action,
}: {
  service?: Service | null;
  skills: { id: string; name: string }[];
  initialSkillIds?: string[];
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  const [title, setTitle] = useState(service?.title ?? '');
  const [slug, setSlug] = useState(service?.slug ?? '');

  function onTitleChange(v: string) {
    setTitle(v);
    if (!service) setSlug(slugify(v));
  }

  return (
    <form action={formAction} className="mt-6 max-w-[640px] space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="title" className="mb-1 block text-xs text-text-faint">
            Title *
          </label>
          <Input
            id="title"
            name="title"
            required
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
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
      </div>
      <div>
        <label htmlFor="card_filename" className="mb-1 block text-xs text-text-faint">
          Card filename
        </label>
        <Input
          id="card_filename"
          name="card_filename"
          defaultValue={service?.card_filename ?? ''}
          placeholder="saas.ts"
        />
        <p className="mt-1 text-xs text-text-faint">
          Title-bar filename. Empty falls back to slug + extension.
        </p>
      </div>
      <div>
        <label htmlFor="description" className="mb-1 block text-xs text-text-faint">
          Description
        </label>
        <Textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={service?.description ?? ''}
        />
      </div>
      <ImageField
        bucket="project-images"
        pathPrefix="services"
        name="image_url"
        label="Cover image"
        defaultUrl={service?.image_url ?? null}
      />
      <div className="flex items-start gap-2">
        <input
          type="checkbox"
          id="show_image"
          name="show_image"
          defaultChecked={service?.show_image ?? true}
          className="mt-0.5 h-4 w-4 cursor-pointer"
        />
        <div>
          <label htmlFor="show_image" className="cursor-pointer text-sm text-text-muted">
            Show cover image on card
          </label>
          <p className="text-xs text-text-faint">
            When off, the card shows the generative line-art even if a cover image is uploaded.
          </p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cta_label" className="mb-1 block text-xs text-text-faint">
            CTA label
          </label>
          <Input id="cta_label" name="cta_label" defaultValue={service?.cta_label ?? ''} />
        </div>
        <div>
          <label htmlFor="cta_url" className="mb-1 block text-xs text-text-faint">
            CTA URL
          </label>
          <Input id="cta_url" name="cta_url" type="text" defaultValue={service?.cta_url ?? ''} />
          <p className="mt-1 text-xs text-text-faint">
            Tip: <span className="font-mono">/contact?service={service?.slug ?? '<slug>'}</span>{' '}
            prefills the contact form with this service.
          </p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="display_order" className="mb-1 block text-xs text-text-faint">
            Display order
          </label>
          <Input
            id="display_order"
            name="display_order"
            type="number"
            min={0}
            defaultValue={String(service?.display_order ?? 0)}
            className="max-w-[120px]"
          />
        </div>
        <div className="flex items-end gap-2 pb-2">
          <input
            type="checkbox"
            id="is_featured"
            name="is_featured"
            defaultChecked={service?.is_featured ?? false}
            className="h-4 w-4"
          />
          <label htmlFor="is_featured" className="text-sm text-text-muted">
            Featured
          </label>
        </div>
        <div className="flex items-end gap-2 pb-2">
          <input
            type="checkbox"
            id="is_visible"
            name="is_visible"
            defaultChecked={service?.is_visible ?? true}
            className="h-4 w-4"
          />
          <label htmlFor="is_visible" className="text-sm text-text-muted">
            Visible
          </label>
        </div>
      </div>
      <SkillPicker skills={skills} initialIds={initialSkillIds} />
      <FormErrorDialog error={state.error} issues={state.issues} fieldLabels={FIELD_LABELS} />
      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving…' : service ? 'Save changes' : 'Create service'}
      </Button>
    </form>
  );
}

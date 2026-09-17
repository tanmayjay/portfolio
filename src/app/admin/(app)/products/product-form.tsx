'use client';

import { useActionState, useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import { ImageField } from '@/components/admin/image-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { slugify } from '@/lib/utils/slug';
import type { Product } from '@/lib/data/products';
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
  status: 'Status',
  display_order: 'Display order',
  is_featured: 'Featured',
};

export function ProductForm({
  product,
  action,
}: {
  product?: Product | null;
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  const [title, setTitle] = useState(product?.title ?? '');
  const [slug, setSlug] = useState(product?.slug ?? '');

  function onTitleChange(v: string) {
    setTitle(v);
    if (!product) setSlug(slugify(v));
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
          defaultValue={product?.card_filename ?? ''}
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
          defaultValue={product?.description ?? ''}
        />
      </div>
      <ImageField
        bucket="project-images"
        pathPrefix="products"
        name="image_url"
        label="Cover image"
        defaultUrl={product?.image_url ?? null}
      />
      <div className="flex items-start gap-2">
        <input
          type="checkbox"
          id="show_image"
          name="show_image"
          defaultChecked={product?.show_image ?? true}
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
          <Input id="cta_label" name="cta_label" defaultValue={product?.cta_label ?? ''} />
        </div>
        <div>
          <label htmlFor="cta_url" className="mb-1 block text-xs text-text-faint">
            CTA URL
          </label>
          <Input id="cta_url" name="cta_url" type="text" defaultValue={product?.cta_url ?? ''} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="status" className="mb-1 block text-xs text-text-faint">
            Status *
          </label>
          <Select id="status" name="status" defaultValue={product?.status ?? 'live'}>
            <option value="beta">beta</option>
            <option value="live">live</option>
            <option value="sunset">sunset</option>
          </Select>
        </div>
        <div>
          <label htmlFor="display_order" className="mb-1 block text-xs text-text-faint">
            Display order
          </label>
          <Input
            id="display_order"
            name="display_order"
            type="number"
            min={0}
            defaultValue={String(product?.display_order ?? 0)}
            className="max-w-[120px]"
          />
        </div>
        <div className="flex items-end gap-2 pb-2">
          <input
            type="checkbox"
            id="is_featured"
            name="is_featured"
            defaultChecked={product?.is_featured ?? false}
            className="h-4 w-4"
          />
          <label htmlFor="is_featured" className="text-sm text-text-muted">
            Featured
          </label>
        </div>
      </div>
      <FormErrorDialog error={state.error} issues={state.issues} fieldLabels={FIELD_LABELS} />
      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving…' : product ? 'Save changes' : 'Create product'}
      </Button>
    </form>
  );
}

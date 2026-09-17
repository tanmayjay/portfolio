'use client';

import { useActionState, useState } from 'react';

import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import { TiptapEditor } from '@/components/admin/tiptap-editor';
import { ImageField } from '@/components/admin/image-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { slugify } from '@/lib/utils/slug';
import type { Category } from '@/lib/data/categories';
import type { Tag } from '@/lib/data/tags';
import type { FormErrorState } from '@/lib/validation/form-error';

type PostLike = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  featured_image_url: string | null;
  status: string;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  canonical_url: string | null;
  card_filename: string | null;
  show_image: boolean | null;
};

type State = FormErrorState;

const FIELD_LABELS: Record<string, string> = {
  title: 'Title',
  slug: 'Slug',
  card_filename: 'Card filename',
  excerpt: 'Excerpt',
  content: 'Content',
  featured_image_url: 'Featured image',
  status: 'Status',
  show_image: 'Show cover image on card',
  category_ids: 'Categories',
  tag_ids: 'Tags',
  seo_title: 'SEO title',
  seo_description: 'SEO description',
  og_image_url: 'OG image',
  canonical_url: 'Canonical URL',
};

export function PostForm({
  post,
  categories,
  tags,
  initialCategoryIds,
  initialTagIds,
  action,
}: {
  post?: PostLike | null;
  categories: Category[];
  tags: Tag[];
  initialCategoryIds: string[];
  initialTagIds: string[];
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  const [categoryIds, setCategoryIds] = useState<string[]>(initialCategoryIds);
  const [tagIds, setTagIds] = useState<string[]>(initialTagIds);
  const [title, setTitle] = useState(post?.title ?? '');
  const [slug, setSlug] = useState(post?.slug ?? '');

  function onTitleChange(v: string) {
    setTitle(v);
    if (!post) setSlug(slugify(v));
  }

  return (
    <form action={formAction} className="mt-6 space-y-6">
      {/* Hidden taxonomy payloads */}
      <input type="hidden" name="category_ids" value={JSON.stringify(categoryIds)} />
      <input type="hidden" name="tag_ids" value={JSON.stringify(tagIds)} />

      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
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
          defaultValue={post?.card_filename ?? ''}
          placeholder="saas.ts"
        />
        <p className="mt-1 text-xs text-text-faint">
          Title-bar filename. Empty falls back to slug + extension.
        </p>
      </div>

      <div>
        <label htmlFor="excerpt" className="mb-1 block text-xs text-text-faint">
          Excerpt
        </label>
        <Textarea id="excerpt" name="excerpt" rows={2} defaultValue={post?.excerpt ?? ''} />
      </div>

      <div>
        <label className="mb-1 block text-xs text-text-faint">Content</label>
        <TiptapEditor defaultValue={post?.content ?? ''} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <ImageField
          bucket="blog-images"
          pathPrefix="blog"
          name="featured_image_url"
          label="Featured image"
          defaultUrl={post?.featured_image_url ?? null}
        />
        <div>
          <label htmlFor="status" className="mb-1 block text-xs text-text-faint">
            Status *
          </label>
          <Select id="status" name="status" defaultValue={post?.status ?? 'draft'}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </Select>
          <p className="mt-1 text-xs text-text-faint">Published sets published_at once.</p>
        </div>
      </div>
      <div className="flex items-start gap-2">
        <input
          type="checkbox"
          id="show_image"
          name="show_image"
          defaultChecked={post?.show_image ?? true}
          className="mt-0.5 h-4 w-4 cursor-pointer"
        />
        <div>
          <label htmlFor="show_image" className="cursor-pointer text-sm text-text-muted">
            Show cover image on card
          </label>
          <p className="text-xs text-text-faint">
            When off, the card shows the generative line-art even if a featured image is uploaded.
          </p>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs text-text-faint">Categories</label>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <label
              key={c.id}
              className="flex items-center gap-1.5 rounded border border-border px-2.5 py-1 text-xs text-text-muted"
            >
              <input
                type="checkbox"
                checked={categoryIds.includes(c.id)}
                onChange={(e) =>
                  setCategoryIds((prev) =>
                    e.target.checked ? [...prev, c.id] : prev.filter((id) => id !== c.id),
                  )
                }
              />
              {c.name}
            </label>
          ))}
          {categories.length === 0 && (
            <span className="text-xs text-text-faint">No categories yet.</span>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs text-text-faint">Tags</label>
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <label
              key={t.id}
              className="flex items-center gap-1.5 rounded border border-border px-2.5 py-1 text-xs text-text-muted"
            >
              <input
                type="checkbox"
                checked={tagIds.includes(t.id)}
                onChange={(e) =>
                  setTagIds((prev) =>
                    e.target.checked ? [...prev, t.id] : prev.filter((id) => id !== t.id),
                  )
                }
              />
              {t.name}
            </label>
          ))}
          {tags.length === 0 && <span className="text-xs text-text-faint">No tags yet.</span>}
        </div>
      </div>

      <details className="rounded border border-border p-4">
        <summary className="cursor-pointer text-sm text-text">SEO</summary>
        <div className="mt-4 space-y-3">
          <Input
            name="seo_title"
            placeholder="SEO title (optional)"
            defaultValue={post?.seo_title ?? ''}
          />
          <Textarea
            name="seo_description"
            placeholder="SEO description"
            rows={2}
            defaultValue={post?.seo_description ?? ''}
          />
          <ImageField
            bucket="blog-images"
            pathPrefix="blog"
            name="og_image_url"
            label="OG image"
            defaultUrl={post?.og_image_url ?? null}
            hint="Falls back to the site default for link previews."
          />
          <Input
            name="canonical_url"
            placeholder="Canonical URL"
            type="url"
            defaultValue={post?.canonical_url ?? ''}
          />
        </div>
      </details>

      <FormErrorDialog error={state.error} issues={state.issues} fieldLabels={FIELD_LABELS} />

      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving…' : post ? 'Save changes' : 'Create post'}
      </Button>
    </form>
  );
}

'use client';

import { useActionState, useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import { ImageField } from '@/components/admin/image-field';
import { SkillPicker } from '@/components/admin/skill-picker';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { slugify } from '@/lib/utils/slug';
import type { Project } from '@/lib/data/projects';
import type { FormErrorState } from '@/lib/validation/form-error';

type State = FormErrorState;

const FIELD_LABELS: Record<string, string> = {
  title: 'Title',
  slug: 'Slug',
  card_filename: 'Card filename',
  short_description: 'Short description',
  description: 'Description',
  image_url: 'Cover image',
  show_image: 'Show cover image on card',
  github_url: 'GitHub URL',
  live_url: 'Live URL',
  project_url: 'Attach URL',
  associated_with: 'Associated with',
  status: 'Status',
  display_order: 'Display order',
  is_featured: 'Featured',
  skill_ids: 'Skills',
};

export function ProjectForm({
  project,
  skills,
  initialSkillIds,
  action,
}: {
  project?: Project | null;
  skills: { id: string; name: string }[];
  initialSkillIds?: string[];
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  const [title, setTitle] = useState(project?.title ?? '');
  const [slug, setSlug] = useState(project?.slug ?? '');

  function onTitleChange(v: string) {
    setTitle(v);
    if (!project) setSlug(slugify(v));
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
            placeholder="my-project"
          />
          <p className="mt-1 text-xs text-text-faint">Auto from title, editable.</p>
        </div>
      </div>
      <div>
        <label htmlFor="card_filename" className="mb-1 block text-xs text-text-faint">
          Card filename
        </label>
        <Input
          id="card_filename"
          name="card_filename"
          defaultValue={project?.card_filename ?? ''}
          placeholder="saas.ts"
        />
        <p className="mt-1 text-xs text-text-faint">
          Title-bar filename. Empty falls back to slug + extension.
        </p>
      </div>

      <div>
        <label htmlFor="short_description" className="mb-1 block text-xs text-text-faint">
          Short description
        </label>
        <Textarea
          id="short_description"
          name="short_description"
          rows={2}
          defaultValue={project?.short_description ?? ''}
        />
      </div>
      <div>
        <label htmlFor="description" className="mb-1 block text-xs text-text-faint">
          Description
        </label>
        <Textarea
          id="description"
          name="description"
          rows={5}
          defaultValue={project?.description ?? ''}
        />
      </div>

      <ImageField
        bucket="project-images"
        pathPrefix="projects"
        name="image_url"
        label="Cover image"
        defaultUrl={project?.image_url ?? null}
      />
      <div className="flex items-start gap-2">
        <input
          type="checkbox"
          id="show_image"
          name="show_image"
          defaultChecked={project?.show_image ?? true}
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
          <label htmlFor="github_url" className="mb-1 block text-xs text-text-faint">
            GitHub URL
          </label>
          <Input
            id="github_url"
            name="github_url"
            type="url"
            defaultValue={project?.github_url ?? ''}
          />
        </div>
        <div>
          <label htmlFor="live_url" className="mb-1 block text-xs text-text-faint">
            Live URL
          </label>
          <Input id="live_url" name="live_url" type="url" defaultValue={project?.live_url ?? ''} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="project_url" className="mb-1 block text-xs text-text-faint">
            Attach URL
          </label>
          <Input
            id="project_url"
            name="project_url"
            type="url"
            placeholder="https://…"
            defaultValue={
              (project as unknown as { project_url?: string | null })?.project_url ?? ''
            }
          />
          <p className="mt-1 text-xs text-text-faint">
            Primary link shown on card (case study, demo, etc.).
          </p>
        </div>
        <div>
          <label htmlFor="associated_with" className="mb-1 block text-xs text-text-faint">
            Associated with
          </label>
          <Input
            id="associated_with"
            name="associated_with"
            placeholder="Company / institute or leave blank for Personal"
            defaultValue={
              (project as unknown as { associated_with?: string | null })?.associated_with ?? ''
            }
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="status" className="mb-1 block text-xs text-text-faint">
            Status
          </label>
          <Input
            id="status"
            name="status"
            placeholder="completed"
            defaultValue={project?.status ?? 'completed'}
          />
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
            defaultValue={String(project?.display_order ?? 0)}
            className="max-w-[120px]"
          />
        </div>
        <div className="flex items-end gap-2 pb-2">
          <input
            type="checkbox"
            id="is_featured"
            name="is_featured"
            defaultChecked={project?.is_featured ?? false}
            className="h-4 w-4"
          />
          <label htmlFor="is_featured" className="text-sm text-text-muted">
            Featured
          </label>
        </div>
      </div>

      <SkillPicker skills={skills} initialIds={initialSkillIds} />

      <FormErrorDialog error={state.error} issues={state.issues} fieldLabels={FIELD_LABELS} />

      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving…' : project ? 'Save changes' : 'Create project'}
      </Button>
    </form>
  );
}

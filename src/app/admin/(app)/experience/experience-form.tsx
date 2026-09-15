'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { ImageField } from '@/components/admin/image-field';
import { SkillPicker } from '@/components/admin/skill-picker';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Experience } from '@/lib/data/experiences';

type State = { error: string | null };

export function ExperienceForm({
  experience,
  skills,
  initialSkillIds,
  action,
}: {
  experience?: Experience | null;
  skills: { id: string; name: string }[];
  initialSkillIds?: string[];
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [state, formAction, isPending] = useActionState(action, { error: null });

  return (
    <form action={formAction} className="mt-6 max-w-[640px] space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="company" className="mb-1 block text-[12px] text-text-faint">
            Company *
          </label>
          <Input id="company" name="company" required defaultValue={experience?.company ?? ''} />
        </div>
        <div>
          <label htmlFor="position" className="mb-1 block text-[12px] text-text-faint">
            Position *
          </label>
          <Input id="position" name="position" required defaultValue={experience?.position ?? ''} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="employment_type" className="mb-1 block text-[12px] text-text-faint">
            Employment type
          </label>
          <Input
            id="employment_type"
            name="employment_type"
            placeholder="Full-time"
            defaultValue={experience?.employment_type ?? ''}
          />
        </div>
        <div>
          <label htmlFor="location" className="mb-1 block text-[12px] text-text-faint">
            Location
          </label>
          <Input
            id="location"
            name="location"
            placeholder="Remote — FL, USA"
            defaultValue={experience?.location ?? ''}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="start_date" className="mb-1 block text-[12px] text-text-faint">
            Start date *
          </label>
          <Input
            id="start_date"
            name="start_date"
            type="date"
            required
            defaultValue={experience?.start_date ?? ''}
          />
        </div>
        <div>
          <label htmlFor="end_date" className="mb-1 block text-[12px] text-text-faint">
            End date
          </label>
          <Input
            id="end_date"
            name="end_date"
            type="date"
            defaultValue={experience?.end_date ?? ''}
          />
        </div>
        <div className="flex items-end gap-2 pb-2">
          <input
            type="checkbox"
            id="is_current"
            name="is_current"
            defaultChecked={experience?.is_current ?? false}
            className="h-4 w-4"
          />
          <label htmlFor="is_current" className="text-[13px] text-text-muted">
            Current
          </label>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="company_url" className="mb-1 block text-[12px] text-text-faint">
            Company URL
          </label>
          <Input
            id="company_url"
            name="company_url"
            type="url"
            placeholder="https://…"
            defaultValue={experience?.company_url ?? ''}
          />
        </div>
        <div>
          <ImageField
            bucket="company-logos"
            pathPrefix="logos"
            name="company_logo_url"
            label="Company logo"
            defaultUrl={experience?.company_logo_url ?? null}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="team_name" className="mb-1 block text-[12px] text-text-faint">
            Team
          </label>
          <Input
            id="team_name"
            name="team_name"
            placeholder="e.g. Growth"
            defaultValue={experience?.team_name ?? ''}
          />
        </div>
        <div>
          <label htmlFor="team_url" className="mb-1 block text-[12px] text-text-faint">
            Team URL
          </label>
          <Input
            id="team_url"
            name="team_url"
            type="url"
            placeholder="https://…"
            defaultValue={experience?.team_url ?? ''}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="product_name" className="mb-1 block text-[12px] text-text-faint">
            Product
          </label>
          <Input
            id="product_name"
            name="product_name"
            placeholder="e.g. OptinMonster"
            defaultValue={experience?.product_name ?? ''}
          />
        </div>
        <div>
          <label htmlFor="product_url" className="mb-1 block text-[12px] text-text-faint">
            Product URL
          </label>
          <Input
            id="product_url"
            name="product_url"
            type="url"
            placeholder="https://…"
            defaultValue={experience?.product_url ?? ''}
          />
        </div>
      </div>

      <div>
        <label htmlFor="summary" className="mb-1 block text-[12px] text-text-faint">
          Summary
        </label>
        <Textarea id="summary" name="summary" rows={2} defaultValue={experience?.summary ?? ''} />
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-[12px] text-text-faint">
          Description
        </label>
        <Textarea
          id="description"
          name="description"
          rows={5}
          defaultValue={experience?.description ?? ''}
        />
      </div>

      <div>
        <label htmlFor="display_order" className="mb-1 block text-[12px] text-text-faint">
          Display order
        </label>
        <Input
          id="display_order"
          name="display_order"
          type="number"
          min={0}
          defaultValue={String(experience?.display_order ?? 0)}
          className="max-w-[120px]"
        />
      </div>

      <SkillPicker skills={skills} initialIds={initialSkillIds} />

      {state.error && (
        <p
          role="alert"
          className="rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-[13px] text-[#e0a458]"
        >
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving…' : experience ? 'Save changes' : 'Create experience'}
      </Button>
    </form>
  );
}

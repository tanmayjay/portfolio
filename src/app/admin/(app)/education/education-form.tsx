'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import { ImageField } from '@/components/admin/image-field';
import { SkillPicker } from '@/components/admin/skill-picker';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Education } from '@/lib/data/education';
import type { FormErrorState } from '@/lib/validation/form-error';

type State = FormErrorState;

const FIELD_LABELS: Record<string, string> = {
  institution: 'Institution',
  degree: 'Degree',
  field: 'Field',
  location: 'Location',
  institution_url: 'Institution URL',
  start_date: 'Start date',
  end_date: 'End date',
  display_order: 'Display order',
  gpa: 'CGPA / GPA',
  gpa_scale: 'Scale (out of)',
  logo_url: 'Logo',
  description: 'Description',
  skill_ids: 'Skills',
};

export function EducationForm({
  education,
  skills,
  initialSkillIds,
  action,
}: {
  education?: Education | null;
  skills: { id: string; name: string }[];
  initialSkillIds?: string[];
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  return (
    <form action={formAction} className="mt-6 max-w-[640px] space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="institution" className="mb-1 block text-xs text-text-faint">
            Institution *
          </label>
          <Input
            id="institution"
            name="institution"
            required
            defaultValue={education?.institution ?? ''}
          />
        </div>
        <div>
          <label htmlFor="degree" className="mb-1 block text-xs text-text-faint">
            Degree *
          </label>
          <Input id="degree" name="degree" required defaultValue={education?.degree ?? ''} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="field" className="mb-1 block text-xs text-text-faint">
            Field
          </label>
          <Input id="field" name="field" defaultValue={education?.field ?? ''} />
        </div>
        <div>
          <label htmlFor="location" className="mb-1 block text-xs text-text-faint">
            Location
          </label>
          <Input
            id="location"
            name="location"
            placeholder="City, Country"
            defaultValue={education?.location ?? ''}
          />
        </div>
      </div>
      <div>
        <label htmlFor="institution_url" className="mb-1 block text-xs text-text-faint">
          Institution URL
        </label>
        <Input
          id="institution_url"
          name="institution_url"
          type="url"
          defaultValue={education?.institution_url ?? ''}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="start_date" className="mb-1 block text-xs text-text-faint">
            Start date
          </label>
          <Input
            id="start_date"
            name="start_date"
            type="date"
            defaultValue={education?.start_date ?? ''}
          />
        </div>
        <div>
          <label htmlFor="end_date" className="mb-1 block text-xs text-text-faint">
            End date
          </label>
          <Input
            id="end_date"
            name="end_date"
            type="date"
            defaultValue={education?.end_date ?? ''}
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
            defaultValue={String(education?.display_order ?? 0)}
            className="max-w-[120px]"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="gpa" className="mb-1 block text-xs text-text-faint">
            CGPA / GPA
          </label>
          <Input
            id="gpa"
            name="gpa"
            type="number"
            inputMode="decimal"
            step="0.01"
            min={0}
            max={10}
            placeholder="e.g. 3.50"
            defaultValue={education?.gpa != null ? String(education.gpa) : ''}
          />
        </div>
        <div>
          <label htmlFor="gpa_scale" className="mb-1 block text-xs text-text-faint">
            Scale (out of)
          </label>
          <Input
            id="gpa_scale"
            name="gpa_scale"
            type="number"
            inputMode="decimal"
            step="0.01"
            min={0}
            max={10}
            placeholder="4 (default)"
            defaultValue={education?.gpa_scale != null ? String(education.gpa_scale) : ''}
          />
        </div>
      </div>
      <ImageField
        bucket="company-logos"
        pathPrefix="education"
        name="logo_url"
        label="Logo"
        defaultUrl={education?.logo_url ?? null}
      />
      <div>
        <label htmlFor="description" className="mb-1 block text-xs text-text-faint">
          Description
        </label>
        <Textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={education?.description ?? ''}
        />
      </div>
      <SkillPicker skills={skills} initialIds={initialSkillIds} />
      <FormErrorDialog error={state.error} issues={state.issues} fieldLabels={FIELD_LABELS} />
      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving…' : education ? 'Save changes' : 'Create education'}
      </Button>
    </form>
  );
}

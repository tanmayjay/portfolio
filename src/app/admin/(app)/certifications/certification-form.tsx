'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Tables } from '@/types/database';
import type { FormErrorState } from '@/lib/validation/form-error';

type Cert = Tables<'certifications'>;
type State = FormErrorState;

const FIELD_LABELS: Record<string, string> = {
  name: 'Name',
  issuer: 'Issuer',
  issue_date: 'Issue date',
  expiry_date: 'Expiry date',
  credential_url: 'Credential URL',
  credential_id: 'Credential ID',
  description: 'Description',
  display_order: 'Display order',
};

export function CertificationForm({
  cert,
  action,
}: {
  cert?: Cert | null;
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  return (
    <form action={formAction} className="mt-6 max-w-[640px] space-y-4">
      <div>
        <label htmlFor="name" className="mb-1 block text-xs text-text-faint">
          Name *
        </label>
        <Input id="name" name="name" required defaultValue={cert?.name ?? ''} />
      </div>
      <div>
        <label htmlFor="issuer" className="mb-1 block text-xs text-text-faint">
          Issuer
        </label>
        <Input id="issuer" name="issuer" defaultValue={cert?.issuer ?? ''} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="issue_date" className="mb-1 block text-xs text-text-faint">
            Issue date
          </label>
          <Input
            id="issue_date"
            name="issue_date"
            type="date"
            defaultValue={cert?.issue_date ?? ''}
          />
        </div>
        <div>
          <label htmlFor="expiry_date" className="mb-1 block text-xs text-text-faint">
            Expiry date
          </label>
          <Input
            id="expiry_date"
            name="expiry_date"
            type="date"
            defaultValue={cert?.expiry_date ?? ''}
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="credential_url" className="mb-1 block text-xs text-text-faint">
            Credential URL
          </label>
          <Input
            id="credential_url"
            name="credential_url"
            type="url"
            defaultValue={cert?.credential_url ?? ''}
          />
        </div>
        <div>
          <label htmlFor="credential_id" className="mb-1 block text-xs text-text-faint">
            Credential ID
          </label>
          <Input id="credential_id" name="credential_id" defaultValue={cert?.credential_id ?? ''} />
        </div>
      </div>
      <div>
        <label htmlFor="description" className="mb-1 block text-xs text-text-faint">
          Description
        </label>
        <Textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={cert?.description ?? ''}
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
          defaultValue={String(cert?.display_order ?? 0)}
          className="max-w-[120px]"
        />
      </div>
      <FormErrorDialog error={state.error} issues={state.issues} fieldLabels={FIELD_LABELS} />
      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving…' : cert ? 'Save changes' : 'Create certification'}
      </Button>
    </form>
  );
}

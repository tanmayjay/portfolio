'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import { Input } from '@/components/ui/input';
import type { FieldIssue } from '@/lib/validation/form-error';
import type { Tables } from '@/types/database';

type EmailSettings = Tables<'email_settings'>;
type State = { error: string | null; success: string | null; issues?: FieldIssue[] };

const FIELD_LABELS: Record<string, string> = {
  enabled: 'Send email on every contact submission',
  smtp_host: 'SMTP host',
  smtp_port: 'Port',
  smtp_secure: 'Encryption',
  smtp_user: 'SMTP username',
  smtp_pass: 'SMTP password',
  from_email: 'From email',
  from_name: 'From name',
  notify_email: 'Notify email',
};

function Field({
  id,
  label,
  children,
  hint,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-[12px] font-medium text-text-muted">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-[11.5px] leading-5 text-text-faint">{hint}</p>}
    </div>
  );
}

export function EmailForm({
  settings,
  action,
}: {
  settings?: EmailSettings | null;
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [state, formAction, isPending] = useActionState(action, {
    error: null,
    success: null,
  });

  return (
    <section className="rounded-xl border border-border bg-bg-card p-5 sm:p-6">
      <h2 className="font-display text-[15px] text-text">Contact email</h2>
      <p className="mt-1 text-[12.5px] text-text-muted">
        When enabled, each contact-form submission is also sent as an email via your SMTP server.
        Works with any free provider (e.g. Gmail with an app password).
      </p>
      <form action={formAction} className="mt-5 space-y-4">
        <label className="flex items-center gap-2 text-[13px] text-text">
          <input
            type="checkbox"
            name="enabled"
            defaultChecked={settings?.enabled ?? false}
            className="h-4 w-4 rounded border-border bg-bg-raised text-green focus:ring-green"
          />
          Send email on every contact submission
        </label>
        <div className="grid gap-4 lg:grid-cols-2">
          <Field
            id="email-smtp-host"
            label="SMTP host"
            hint="e.g. smtp.gmail.com — port 587 with STARTTLS, or 465 with SSL."
          >
            <Input
              id="email-smtp-host"
              name="smtp_host"
              defaultValue={settings?.smtp_host ?? ''}
              placeholder="smtp.gmail.com"
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field id="email-smtp-port" label="Port">
              <Input
                id="email-smtp-port"
                name="smtp_port"
                type="number"
                min={1}
                max={65535}
                defaultValue={settings?.smtp_port ?? 587}
              />
            </Field>
            <Field id="email-smtp-secure" label="Encryption">
              <label className="flex h-10 items-center gap-2 text-[13px] text-text">
                <input
                  type="checkbox"
                  id="email-smtp-secure"
                  name="smtp_secure"
                  defaultChecked={settings?.smtp_secure ?? false}
                  className="h-4 w-4 rounded border-border bg-bg-raised text-green focus:ring-green"
                />
                SSL (465)
              </label>
            </Field>
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Field id="email-smtp-user" label="SMTP username">
            <Input
              id="email-smtp-user"
              name="smtp_user"
              defaultValue={settings?.smtp_user ?? ''}
              placeholder="you@example.com"
              autoComplete="username"
            />
          </Field>
          <Field
            id="email-smtp-pass"
            label="SMTP password"
            hint="For Gmail use an app password, never your login password."
          >
            <Input
              id="email-smtp-pass"
              name="smtp_pass"
              type="password"
              defaultValue={settings?.smtp_pass ?? ''}
              placeholder="Leave blank to keep the saved value"
              autoComplete="new-password"
            />
          </Field>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Field id="email-from" label="From email">
            <Input
              id="email-from"
              name="from_email"
              type="email"
              defaultValue={settings?.from_email ?? ''}
              placeholder="noreply@yourdomain.com"
            />
          </Field>
          <Field id="email-from-name" label="From name">
            <Input
              id="email-from-name"
              name="from_name"
              defaultValue={settings?.from_name ?? ''}
              placeholder="Portfolio contact form"
            />
          </Field>
        </div>
        <Field
          id="email-notify"
          label="Notify email *"
          hint="Submissions are emailed to this address. Reply-To is set to the visitor."
        >
          <Input
            id="email-notify"
            name="notify_email"
            type="email"
            defaultValue={settings?.notify_email ?? ''}
            placeholder="you@yourdomain.com"
          />
        </Field>
        <FormErrorDialog error={state.error} issues={state.issues} fieldLabels={FIELD_LABELS} />
        {state.success && (
          <p
            role="status"
            className="rounded-md border border-green/30 bg-green/10 px-3 py-2 text-sm text-green"
          >
            {state.success}
          </p>
        )}
        <Button type="submit" size="sm" disabled={isPending}>
          {isPending ? 'Saving…' : 'Save email settings'}
        </Button>
      </form>
    </section>
  );
}

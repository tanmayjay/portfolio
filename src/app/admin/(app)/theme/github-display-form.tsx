'use client';

import { useActionState, useState } from 'react';

import { Button } from '@/components/ui/button';
import { GitHubPanel } from '@/components/public/github-panel';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import type { FormErrorState } from '@/lib/validation/form-error';
import {
  DEFAULT_GITHUB_DISPLAY,
  GITHUB_BLOCKS,
  type GitHubBlockKey,
  type GitHubDisplaySettings,
} from '@/lib/data/github-display';
import type { GitHubDashboardData } from '@/lib/data/github-dashboard';

type State = FormErrorState;

const FIELD_LABELS: Record<string, string> = {
  show_section: 'Show GitHub section',
  show_pinned: 'Pinned repositories',
  show_recent: 'Recently created',
  show_top: 'Most starred',
  show_heatmap: 'Contribution heatmap',
  show_languages: 'Languages',
  show_pull_requests: 'Recent pull requests',
  show_activity: 'Recent activity',
};

export function GitHubDisplayForm({
  initial,
  previewData,
  previewLive,
  action,
}: {
  initial: GitHubDisplaySettings;
  previewData: GitHubDashboardData;
  previewLive: boolean;
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [fields, setFields] = useState<GitHubDisplaySettings>({
    ...DEFAULT_GITHUB_DISPLAY,
    ...initial,
  });
  const [state, formAction, isPending] = useActionState(action, { error: null });

  const toggle = (key: GitHubBlockKey | 'show_section') =>
    setFields((f) => ({ ...f, [key]: !f[key] }));

  return (
    <div className="mt-6 space-y-6">
      <form action={formAction} className="space-y-4">
        <label className="flex cursor-pointer items-start gap-3 rounded-md border border-border bg-bg-raised px-3 py-2.5">
          <input
            type="checkbox"
            name="show_section"
            checked={fields.show_section}
            onChange={() => toggle('show_section')}
            className="mt-1 h-4 w-4 shrink-0 accent-green"
          />
          <span>
            <span className="block text-sm font-medium text-text">Show GitHub section</span>
            <span className="block text-xs text-text-faint">
              Master switch for the homepage “Currently building” panel
            </span>
          </span>
        </label>
        <div>
          <h4 className="font-mono text-[11px] uppercase tracking-wide text-text-faint">
            Visible blocks
          </h4>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {GITHUB_BLOCKS.map(({ key, label, hint }) => (
              <label
                key={key}
                className="flex cursor-pointer items-start gap-3 rounded-md border border-border bg-bg-raised px-3 py-2.5"
              >
                <input
                  type="checkbox"
                  name={key}
                  checked={fields[key]}
                  onChange={() => toggle(key)}
                  className="mt-1 h-4 w-4 shrink-0 accent-green"
                />
                <span>
                  <span className="block text-sm text-text">{label}</span>
                  <span className="block text-xs text-text-faint">{hint}</span>
                </span>
              </label>
            ))}
          </div>
        </div>
        <FormErrorDialog error={state.error} issues={state.issues} fieldLabels={FIELD_LABELS} />
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Saving…' : 'Save GitHub display'}
        </Button>
      </form>

      <div>
        <div className="flex items-center gap-2">
          <h4 className="font-mono text-[11px] uppercase tracking-wide text-text-faint">
            Live preview
          </h4>
          <span className="rounded-full border border-border bg-bg-raised px-2 py-px font-mono text-[10px] text-text-faint">
            {previewLive ? 'live GitHub data' : 'sample data · GitHub unreachable'}
          </span>
        </div>
        <div className="mt-2">
          {fields.show_section ? (
            <GitHubPanel data={previewData} fields={fields} />
          ) : (
            <p className="rounded-md border border-dashed border-border p-4 text-sm text-text-faint">
              Section hidden — the homepage “Currently building” panel will not render.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

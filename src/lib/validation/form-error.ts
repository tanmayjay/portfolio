import type { z } from 'zod';

/** One failed field from a server-action validation or save error. */
export interface FieldIssue {
  /** Form input name, e.g. `upwork_url`. Empty for form-level errors. */
  field: string;
  message: string;
}

/** Standard shape for admin form action state. */
export interface FormErrorState {
  error: string | null;
  issues?: FieldIssue[];
}

/**
 * Convert a ZodError into action state: first issue as the summary plus
 * every issue with its field path so the UI can name the offending inputs.
 */
export function zodFormError(error: z.ZodError, fallback = 'Invalid input.'): FormErrorState {
  const issues: FieldIssue[] = error.issues.map((issue) => ({
    field: issue.path.length > 0 ? String(issue.path[0]) : '',
    message: issue.message,
  }));
  return { error: issues[0]?.message ?? fallback, issues };
}

/** Fallback label when a form doesn't map a field name explicitly. */
export function humanizeField(field: string): string {
  const words = field
    .replace(/_url$/, '')
    .split('_')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1));
  return words.length > 0 ? words.join(' ') : field;
}

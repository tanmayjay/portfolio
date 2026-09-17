'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormErrorDialog } from '@/components/admin/form-error-dialog';
import type { FormErrorState } from '@/lib/validation/form-error';

type State = FormErrorState;

const FIELD_LABELS: Record<string, string> = {
  area: 'Area',
  bg: 'Background',
  bg_raised: 'Raised',
  bg_card: 'Card',
  border: 'Border',
  text: 'Text',
  text_dim: 'Dim',
  text_muted: 'Muted',
  text_faint: 'Faint',
  bg_base: 'BG base',
  cta_green: 'CTA green',
  accent_about: 'Accent About',
  accent_experience: 'Accent Experience',
  accent_education: 'Accent Education',
  accent_services: 'Accent Services',
  accent_products: 'Accent Products',
  accent_blog: 'Accent Blog',
};

function ColorField({
  id,
  label,
  value,
  fallback,
}: {
  id: string;
  label: string;
  value?: string | null;
  fallback: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs text-text-faint">
        {label}
      </label>
      <Input id={id} name={id} type="color" defaultValue={value ?? fallback} />
    </div>
  );
}

export function ThemeForm({
  area,
  theme,
  action,
}: {
  area: 'frontend' | 'admin';
  theme: Record<string, string> | null;
  action: (prevState: State, formData: FormData) => Promise<State>;
}) {
  const [state, formAction, isPending] = useActionState(action, { error: null });
  return (
    <form action={formAction} className="mt-6 space-y-4">
      <input type="hidden" name="area" value={area} />
      <div>
        <h4 className="font-mono text-[11px] uppercase tracking-wide text-text-faint">Surfaces</h4>
        <div className="mt-2 grid gap-4 sm:grid-cols-4">
          <ColorField id="bg" label="Background" value={theme?.bg} fallback="#121214" />
          <ColorField id="bg_raised" label="Raised" value={theme?.bg_raised} fallback="#17171a" />
          <ColorField id="bg_card" label="Card" value={theme?.bg_card} fallback="#1b1b1e" />
          <ColorField id="border" label="Border" value={theme?.border} fallback="#232326" />
        </div>
      </div>
      <div>
        <h4 className="font-mono text-[11px] uppercase tracking-wide text-text-faint">Ink</h4>
        <div className="mt-2 grid gap-4 sm:grid-cols-4">
          <ColorField id="text" label="Text" value={theme?.text} fallback="#f4f2ec" />
          <ColorField id="text_dim" label="Dim" value={theme?.text_dim} fallback="#e5e3dd" />
          <ColorField id="text_muted" label="Muted" value={theme?.text_muted} fallback="#a9a7a0" />
          <ColorField id="text_faint" label="Faint" value={theme?.text_faint} fallback="#9a9892" />
        </div>
      </div>
      <div>
        <h4 className="font-mono text-[11px] uppercase tracking-wide text-text-faint">
          Accents + CTA
        </h4>
        <div className="mt-2 grid gap-4 sm:grid-cols-4">
          <ColorField id="bg_base" label="BG base" value={theme?.bg_base} fallback="#121214" />
          <ColorField
            id="cta_green"
            label="CTA green (locked, drives accents)"
            value={theme?.cta_green}
            fallback="#3ecf76"
          />
          <ColorField
            id="accent_about"
            label="Accent About"
            value={theme?.accent_about}
            fallback="#7d9c8a"
          />
          <ColorField
            id="accent_experience"
            label="Accent Experience"
            value={theme?.accent_experience}
            fallback="#e0a458"
          />
          <ColorField
            id="accent_education"
            label="Accent Education"
            value={theme?.accent_education}
            fallback="#9b8ec4"
          />
          <ColorField
            id="accent_services"
            label="Accent Services"
            value={theme?.accent_services}
            fallback="#6c8ee0"
          />
          <ColorField
            id="accent_products"
            label="Accent Products"
            value={theme?.accent_products}
            fallback="#c97fd1"
          />
          <ColorField
            id="accent_blog"
            label="Accent Blog"
            value={theme?.accent_blog}
            fallback="#5fb8c9"
          />
        </div>
      </div>
      <FormErrorDialog error={state.error} issues={state.issues} fieldLabels={FIELD_LABELS} />
      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving…' : 'Save theme'}
      </Button>
    </form>
  );
}

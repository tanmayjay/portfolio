'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

import { submitContactAction, type ContactState } from './actions';

const initialState: ContactState = { success: false, error: null };

export function ContactForm({
  initialSubject,
  initialMessage,
}: {
  initialSubject?: string;
  initialMessage?: string;
}) {
  const [state, formAction, isPending] = useActionState(submitContactAction, initialState);

  if (state.success) {
    return (
      <div className="rounded-md border border-green/30 bg-green/10 px-4 py-3 text-sm text-green">
        Thanks — your message was sent. I&apos;ll get back within a day or two.
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {/* Honeypot — hidden from users, bots fill it */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div>
        <label htmlFor="name" className="mb-1 block text-xs text-text-faint">
          Name *
        </label>
        <Input id="name" name="name" required autoComplete="name" placeholder="Your name" />
      </div>
      <div>
        <label htmlFor="email" className="mb-1 block text-xs text-text-faint">
          Email *
        </label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
        />
      </div>
      <div>
        <label htmlFor="subject" className="mb-1 block text-xs text-text-faint">
          Subject
        </label>
        <Input
          id="subject"
          name="subject"
          placeholder="Subject (optional)"
          defaultValue={initialSubject ?? ''}
        />
      </div>
      <div>
        <label htmlFor="message" className="mb-1 block text-xs text-text-faint">
          Message *
        </label>
        <Textarea
          id="message"
          name="message"
          required
          rows={5}
          placeholder="Your message"
          defaultValue={initialMessage ?? ''}
        />
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400"
        >
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending ? 'Sending…' : 'Send message'}
      </Button>
      <p className="text-xs text-text-faint">
        3 messages/hour limit. RLS: anon never writes directly — service-role insert via Server
        Action.
      </p>
    </form>
  );
}

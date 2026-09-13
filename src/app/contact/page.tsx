import type { Metadata } from 'next';

import { Container } from '@/components/layout/container';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch — consulting, collaborations, or just a hello.',
};

export default function ContactPage() {
  return (
    <Container className="py-16">
      <div className="text-[13px] text-text-faint">Contact</div>
      <h1 className="mt-2 font-display text-[32px] text-text">Get in touch</h1>
      <p className="mt-3 max-w-md text-text-muted">
        I take on a small number of consulting engagements each quarter. Drop a note and I&apos;ll get back within a day or two.
      </p>
      <div className="mt-8 max-w-[520px] rounded-[10px] border border-border bg-bg-card p-6">
        <p className="text-[13.5px] text-text-muted">
          The contact form (validated Server Action → <code className="font-mono text-xs">contact_messages</code>) lands in the next milestone. For now, reach me at{' '}
          <a href="mailto:jktanmay@gmail.com" className="text-text underline decoration-border hover:text-text-muted">
            jktanmay@gmail.com
          </a>
          .
        </p>
        {/* Placeholder inputs for visual parity */}
        <div className="mt-6 flex flex-col gap-4">
          <Input placeholder="Your name" disabled />
          <Input placeholder="you@example.com" disabled />
          <Input placeholder="Subject (optional)" disabled />
          <Textarea placeholder="Your message" disabled rows={4} />
          <Button disabled>Send message — coming soon</Button>
        </div>
      </div>
    </Container>
  );
}

'use client';

import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Container } from '@/components/layout/container';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  return (
    <Container className="flex flex-1 flex-col items-center justify-center py-32 text-center">
      <div className="font-mono text-sm text-green">Something went wrong</div>
      <h1 className="mt-3 font-display text-3xl text-text">Unexpected error</h1>
      <p className="mt-3 max-w-md text-sm text-text-muted">
        {error.message || 'An unexpected error occurred. Please try again.'}
      </p>
      <div className="mt-8 flex gap-3">
        <Button onClick={reset} variant="primary">
          Try again
        </Button>
        <Button onClick={() => router.push('/')} variant="ghost">
          Go home
        </Button>
      </div>
    </Container>
  );
}

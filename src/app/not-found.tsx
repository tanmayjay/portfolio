import Link from 'next/link';

import { buttonClassName } from '@/components/ui/button';
import { Container } from '@/components/layout/container';

export default function NotFound() {
  return (
    <Container className="flex flex-1 flex-col items-center justify-center py-32 text-center">
      <div className="font-mono text-sm text-green">404</div>
      <h1 className="mt-3 font-display text-4xl text-text">Page not found</h1>
      <p className="mt-3 max-w-md text-text-muted">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link href="/" className={buttonClassName({ variant: 'primary', className: 'mt-8' })}>
        Back to home
      </Link>
    </Container>
  );
}

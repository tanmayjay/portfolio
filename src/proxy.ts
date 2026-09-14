import { type NextRequest } from 'next/server';

import { updateSession } from '@/lib/supabase/middleware';

export default async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Auth session refresh is only needed where a session matters.
  // Public pages skip middleware entirely: no per-request getUser
  // roundtrip, and CDN/ISR caching works untouched.
  matcher: ['/admin/:path*', '/auth/:path*'],
};

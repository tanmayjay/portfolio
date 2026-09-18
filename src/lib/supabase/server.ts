import { createServerClient } from '@supabase/ssr';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

import type { Database } from '@/types/database';

function getSupabaseCredentials() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !anonKey) {
    throw new Error('Missing Supabase environment variables');
  }

  return { url, anonKey };
}

/**
 * Server Component / Server Action client.
 * Reads and writes auth cookies via next/headers.
 */
export async function createClient() {
  const { url, anonKey } = getSupabaseCredentials();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // setAll is called from Server Components where cookies are read-only.
          // Middleware is responsible for refreshing the session in that case.
        }
      },
    },
  });
}

/**
 * Privileged service-role client — server-only.
 * Must never be imported into client components or exposed via NEXT_PUBLIC_.
 */
export async function createServiceRoleClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;

  if (!url || !serviceKey) {
    throw new Error('Missing Supabase service-role credentials');
  }

  const cookieStore = await cookies();

  return createServerClient<Database>(url, serviceKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {}
      },
    },
  });
}

/**
 * Cookie-free service-role client for prerender-safe server reads.
 *
 * Unlike {@link createServiceRoleClient} this never touches `next/headers`,
 * so Server Components that use it stay statically prerenderable. Same
 * privilege level (service key bypasses RLS) and same server-only handling:
 * must never be imported into client components, and its results must never
 * leak secrets to the browser. Reads that depend on the *visitor's* session
 * still need {@link createServiceRoleClient} or {@link createClient}.
 */
export function createStaticServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;

  if (!url || !serviceKey) {
    throw new Error('Missing Supabase service-role credentials');
  }

  return createSupabaseClient<Database>(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

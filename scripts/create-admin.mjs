/**
 * Create (or update) the admin user via Supabase Auth admin API.
 * Server-only — requires SUPABASE_SERVICE_ROLE_KEY. Never expose to browser.
 *
 * Usage:
 *   node --env-file=.env.local scripts/create-admin.mjs <email> <password>
 *   # cloud:
 *   NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co \
 *   SUPABASE_SERVICE_ROLE_KEY=eyJ... \
 *   node scripts/create-admin.mjs <email> <password>
 */
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
const [email, password] = process.argv.slice(2);

if (!url || !serviceKey) {
  console.error(
    'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.',
  );
  process.exit(1);
}

if (!email || !password) {
  console.error('Usage: node scripts/create-admin.mjs <email> <password>');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: existing } = await supabase.auth.admin.listUsers();
const match = existing?.users?.find((u) => u.email === email);

if (match) {
  const { error } = await supabase.auth.admin.updateUserById(match.id, {
    password,
    email_confirm: true,
  });
  if (error) throw error;
  console.log(`Updated existing user ${email} (${match.id})`);
} else {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  console.log(`Created admin user ${email} (${data.user?.id})`);
}

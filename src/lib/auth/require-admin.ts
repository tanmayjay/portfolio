import { redirect } from 'next/navigation';

import { getCurrentUser } from './get-current-user';

/**
 * Single-admin model (v1): any authenticated user is admin.
 * Abstracted so adding role checks later is a single-file change.
 */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/admin/login');
  }
  return user;
}

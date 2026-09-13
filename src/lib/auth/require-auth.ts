import { redirect } from 'next/navigation';

import { getCurrentUser } from './get-current-user';

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/admin/login');
  }
  return user;
}

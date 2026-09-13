'use server';

import { revalidatePath } from 'next/cache';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';

export async function updateMessageStatusAction(id: string, status: 'new' | 'read' | 'replied' | 'archived') {
  await requireAdmin();
  const supabase = await createClient();
  await supabase.from('contact_messages').update({ status }).eq('id', id);
  revalidatePath('/admin/messages');
}

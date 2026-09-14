'use server';

import { revalidatePath } from 'next/cache';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';

const STATUSES = ['new', 'read', 'replied', 'archived'] as const;
type MessageStatus = (typeof STATUSES)[number];

function isStatus(s: string): s is MessageStatus {
  return (STATUSES as readonly string[]).includes(s);
}

export async function updateMessageStatusAction(id: string, status: MessageStatus) {
  await requireAdmin();
  if (!isStatus(status)) throw new Error('Invalid status.');
  const supabase = await createClient();
  const { error } = await supabase.from('contact_messages').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/admin/messages');
  revalidatePath('/admin');
}

/**
 * Opening a preview marks a `new` message as `read`. Anything else is
 * left untouched so previewing never advances replied/archived items.
 */
export async function markMessageOpenedAction(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error: readError } = await supabase
    .from('contact_messages')
    .select('status')
    .eq('id', id)
    .maybeSingle();
  if (readError || !data || data.status !== 'new') return;
  await supabase.from('contact_messages').update({ status: 'read' }).eq('id', id);
  revalidatePath('/admin/messages');
  revalidatePath('/admin');
}

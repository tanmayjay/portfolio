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

export async function bulkMessagesAction(formData: FormData) {
  await requireAdmin();
  let ids: string[] = [];
  try {
    const arr = JSON.parse(String(formData.get('ids') ?? '[]'));
    if (Array.isArray(arr)) {
      ids = arr.filter((v): v is string => typeof v === 'string' && v.length > 0).slice(0, 100);
    }
  } catch {
    ids = [];
  }
  const op = String(formData.get('op') ?? '');
  if (ids.length === 0) return;
  const supabase = await createClient();
  if (op === 'delete') {
    const { error } = await supabase.from('contact_messages').delete().in('id', ids);
    if (error) throw new Error(error.message);
  } else if (isStatus(op)) {
    const { error } = await supabase.from('contact_messages').update({ status: op }).in('id', ids);
    if (error) throw new Error(error.message);
  } else {
    throw new Error('Invalid bulk action.');
  }
  revalidatePath('/admin/messages');
  revalidatePath('/admin');
}

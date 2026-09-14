'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { skillSchema } from '@/lib/validation/skill';

function toNull(s?: string): string | null {
  const v = s?.trim();
  return !v ? null : v;
}

export async function createSkillAction(prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const raw = {
    name: formData.get('name'),
    category: formData.get('category'),
    icon: formData.get('icon'),
    description: formData.get('description'),
    years_experience: formData.get('years_experience'),
    is_featured: formData.get('is_featured') === 'on',
    display_order: formData.get('display_order'),
  };
  const parsed = skillSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from('skills').insert({
    name: d.name,
    category: d.category,
    icon: toNull(d.icon),
    description: toNull(d.description),
    years_experience: d.years_experience === '' || d.years_experience === undefined ? null : Number(d.years_experience),
    is_featured: !!d.is_featured,
    display_order: d.display_order,
  });
  if (error) return { error: error.message };
  revalidatePath('/');
  revalidatePath('/admin/skills');
  redirect('/admin/skills');
}

export async function updateSkillAction(id: string, prevState: { error: string | null }, formData: FormData) {
  await requireAdmin();
  const raw = {
    name: formData.get('name'),
    category: formData.get('category'),
    icon: formData.get('icon'),
    description: formData.get('description'),
    years_experience: formData.get('years_experience'),
    is_featured: formData.get('is_featured') === 'on',
    display_order: formData.get('display_order'),
  };
  const parsed = skillSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase
    .from('skills')
    .update({
      name: d.name,
      category: d.category,
      icon: toNull(d.icon),
      description: toNull(d.description),
      years_experience: d.years_experience === '' || d.years_experience === undefined ? null : Number(d.years_experience),
      is_featured: !!d.is_featured,
      display_order: d.display_order,
    })
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/');
  revalidatePath('/admin/skills');
  redirect('/admin/skills');
}

export async function deleteSkillAction(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from('skills').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/');
  revalidatePath('/admin/skills');
}

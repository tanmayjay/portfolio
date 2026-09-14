import { createStaticClient } from '@/lib/supabase/static';
import type { Tables } from '@/types/database';

export type Skill = Tables<'skills'>;

export async function getSkills(): Promise<Skill[]> {
  try {
    const supabase = createStaticClient();
    const { data, error } = await supabase
      .from('skills')
      .select('*')
      .order('display_order', { ascending: true });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export function groupSkillsByCategory(skills: Skill[]): Record<string, Skill[]> {
  return skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    const key = skill.category ?? 'other';
    acc[key] ??= [];
    acc[key].push(skill);
    return acc;
  }, {});
}

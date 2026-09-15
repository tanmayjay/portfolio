import { createStaticClient } from '@/lib/supabase/static';
import type { Skill } from '@/lib/data/skills';

export type SkillEntity = 'project' | 'experience' | 'education' | 'service';

type Link = { entityId: string; skill: Skill | null };

async function fetchLinks(entity: SkillEntity, ids: string[]): Promise<Link[]> {
  const supabase = createStaticClient();
  switch (entity) {
    case 'project': {
      const { data } = await supabase
        .from('project_skills')
        .select('project_id, skill:skills(*)')
        .in('project_id', ids);
      return (data ?? []).map((row) => ({ entityId: row.project_id, skill: row.skill }));
    }
    case 'experience': {
      const { data } = await supabase
        .from('experience_skills')
        .select('experience_id, skill:skills(*)')
        .in('experience_id', ids);
      return (data ?? []).map((row) => ({ entityId: row.experience_id, skill: row.skill }));
    }
    case 'education': {
      const { data } = await supabase
        .from('education_skills')
        .select('education_id, skill:skills(*)')
        .in('education_id', ids);
      return (data ?? []).map((row) => ({ entityId: row.education_id, skill: row.skill }));
    }
    case 'service': {
      const { data } = await supabase
        .from('service_skills')
        .select('service_id, skill:skills(*)')
        .in('service_id', ids);
      return (data ?? []).map((row) => ({ entityId: row.service_id, skill: row.skill }));
    }
  }
}

/**
 * Skills attached to a set of entities, grouped by entity id.
 * Returns an empty map on any failure — skill pills never block a page.
 */
export async function getSkillsForEntities(
  entity: SkillEntity,
  ids: string[],
): Promise<Map<string, Skill[]>> {
  const empty = new Map<string, Skill[]>();
  if (ids.length === 0) return empty;
  try {
    const grouped = new Map<string, Skill[]>();
    for (const { entityId, skill } of await fetchLinks(entity, ids)) {
      if (!skill || !entityId) continue;
      const list = grouped.get(entityId) ?? [];
      list.push(skill);
      grouped.set(entityId, list);
    }
    for (const list of grouped.values()) {
      list.sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
    }
    return grouped;
  } catch {
    return empty;
  }
}

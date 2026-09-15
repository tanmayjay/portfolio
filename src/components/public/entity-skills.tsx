import type { Skill } from '@/lib/data/skills';

/** Skills attached to an experience/education/project/service entry. */
export function EntitySkillPills({
  skills,
  label = 'Associated skills',
}: {
  skills: Skill[];
  label?: string;
}) {
  if (skills.length === 0) return null;
  return (
    <div className="mt-3">
      <div className="font-mono text-[11px] uppercase tracking-wide text-text-faint">{label}</div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {skills.map((s) => (
          <span
            key={s.id}
            className="rounded-[6px] border border-border bg-bg-raised px-2 py-0.5 font-mono text-[11px] text-text-muted"
          >
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}

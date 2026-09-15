'use client';

import { useState } from 'react';

/** Checkbox-pill picker that submits selected skill ids as JSON `skill_ids`. */
export function SkillPicker({
  skills,
  initialIds = [],
}: {
  skills: { id: string; name: string }[];
  initialIds?: string[];
}) {
  const [selected, setSelected] = useState<string[]>(initialIds);

  return (
    <div>
      <span className="mb-1 block text-xs text-text-faint">Skills used</span>
      <input type="hidden" name="skill_ids" value={JSON.stringify(selected)} />
      <div className="flex flex-wrap gap-2">
        {skills.map((s) => (
          <label
            key={s.id}
            className="flex items-center gap-1.5 rounded border border-border px-2.5 py-1 text-xs text-text-muted"
          >
            <input
              type="checkbox"
              checked={selected.includes(s.id)}
              onChange={(e) =>
                setSelected((prev) =>
                  e.target.checked ? [...prev, s.id] : prev.filter((id) => id !== s.id),
                )
              }
            />
            {s.name}
          </label>
        ))}
        {skills.length === 0 && (
          <span className="text-xs text-text-faint">No skills yet — add them first.</span>
        )}
      </div>
    </div>
  );
}

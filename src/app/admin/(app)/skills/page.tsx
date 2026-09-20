import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { flatParams, parseTableParams, tableRange } from '@/lib/admin/table';
import { AdminPageHeader } from '@/components/admin/page-header';
import { BulkToolbar } from '@/components/admin/bulk-toolbar';
import { TablePagination } from '@/components/admin/table-pagination';
import { AdminTableCard } from '@/components/admin/table-card';
import { SortTh } from '@/components/admin/table-sort-th';
import { QuickEditSelect, QuickEditText, QuickToggle } from '@/components/admin/quick-edit';
import { DeleteButton } from '@/components/admin/delete-button';

import {
  bulkSkillsAction,
  deleteSkillAction,
  quickUpdateSkillAction,
  updateSkillModalAction,
} from './actions';
import { EditSkillButton } from './edit-skill-button';
import { NewSkillButton } from './new-skill-button';

const BASE_PATH = '/admin/skills';
const TABLE_ID = 'skills';
const ALLOWED_SORTS = ['name', 'category', 'display_order', 'is_featured'] as const;

type SearchParams = Record<string, string | string[] | undefined>;

export default async function SkillsAdminPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const params = parseTableParams(sp, {
    defaultSort: 'display_order',
    defaultDir: 'asc',
    allowedSorts: ALLOWED_SORTS,
  });
  const current = flatParams(sp);
  const { from, to } = tableRange(params.page, params.perPage);

  const supabase = await createClient();
  const [{ data, count }, { data: categories }] = await Promise.all([
    // Full rows — the edit modal needs every field (icon, description,
    // years) so saving never blanks what the table doesn't show.
    supabase
      .from('skills')
      .select('*', { count: 'exact' })
      .order(params.sort, { ascending: params.dir === 'asc' })
      .range(from, to),
    supabase.from('skill_categories').select('slug, label').order('display_order'),
  ]);
  const total = count ?? 0;
  const ids = (data ?? []).map((s) => s.id);
  const categoryOptions = (categories ?? []).map((c) => ({ value: c.slug, label: c.label }));

  // Usage across junction tables — deleting a skill cascades to these
  // links, so surface counts as a confirm warning instead of blocking.
  const usage = new Map<
    string,
    { projects: number; experience: number; education: number; services: number }
  >();
  if (ids.length > 0) {
    const [projects, experience, education, services] = await Promise.all([
      supabase.from('project_skills').select('skill_id').in('skill_id', ids),
      supabase.from('experience_skills').select('skill_id').in('skill_id', ids),
      supabase.from('education_skills').select('skill_id').in('skill_id', ids),
      supabase.from('service_skills').select('skill_id').in('skill_id', ids),
    ]);
    const bump = (skillId: string, key: 'projects' | 'experience' | 'education' | 'services') => {
      const entry = usage.get(skillId) ?? { projects: 0, experience: 0, education: 0, services: 0 };
      entry[key] += 1;
      usage.set(skillId, entry);
    };
    for (const row of projects.data ?? []) bump(row.skill_id, 'projects');
    for (const row of experience.data ?? []) bump(row.skill_id, 'experience');
    for (const row of education.data ?? []) bump(row.skill_id, 'education');
    for (const row of services.data ?? []) bump(row.skill_id, 'services');
  }

  function usageWarning(skillId: string): string | null {
    const u = usage.get(skillId);
    if (!u) return null;
    const parts: string[] = [];
    if (u.projects > 0) parts.push(`${u.projects} project${u.projects === 1 ? '' : 's'}`);
    if (u.experience > 0) parts.push(`${u.experience} experience`);
    if (u.education > 0) parts.push(`${u.education} education`);
    if (u.services > 0) parts.push(`${u.services} service${u.services === 1 ? '' : 's'}`);
    if (parts.length === 0) return null;
    return `Attached to ${parts.join(', ')}. Deleting will also remove these connections.`;
  }

  return (
    <div>
      <AdminPageHeader
        title="Skills"
        description={`${total} skills`}
        secondaryAction={{ label: 'Manage categories', href: '/admin/skills/categories' }}
        actionNode={<NewSkillButton categories={categories ?? []} />}
      />
      <BulkToolbar
        tableId={TABLE_ID}
        action={bulkSkillsAction}
        options={[
          { value: 'delete', label: 'Delete' },
          { value: 'featured', label: 'Set featured' },
          { value: 'unfeatured', label: 'Unset featured' },
          { value: 'set-category', label: 'Set category' },
        ]}
        extra={{
          op: 'set-category',
          content: (
            <select
              name="category"
              aria-label="Target category"
              defaultValue={categoryOptions[0]?.value ?? ''}
              className="rounded-md border border-border bg-bg-raised px-2 py-1.5 text-xs text-text"
            >
              {categoryOptions.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          ),
        }}
      />
      <AdminTableCard>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="w-8 px-4 py-2">
                <input
                  type="checkbox"
                  data-bulk-select-all={TABLE_ID}
                  aria-label="Select all skills"
                  className="h-3.5 w-3.5 accent-green"
                />
              </th>
              <SortTh
                label="Name"
                column="name"
                basePath={BASE_PATH}
                sort={params.sort}
                dir={params.dir}
                current={current}
              />
              <SortTh
                label="Category"
                column="category"
                basePath={BASE_PATH}
                sort={params.sort}
                dir={params.dir}
                current={current}
              />
              <SortTh
                label="Featured"
                column="is_featured"
                basePath={BASE_PATH}
                sort={params.sort}
                dir={params.dir}
                current={current}
              />
              <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
            </tr>
          </thead>
          <tbody>
            {(data ?? []).length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-text-faint">
                  No skills yet.
                </td>
              </tr>
            ) : (
              (data ?? []).map((s) => (
                <tr key={s.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      data-bulk-table={TABLE_ID}
                      value={s.id}
                      aria-label={`Select ${s.name}`}
                      className="h-3.5 w-3.5 accent-green"
                    />
                  </td>
                  <td className="px-4 py-3 text-sm text-text">
                    <QuickEditText
                      id={s.id}
                      field="name"
                      value={s.name}
                      save={quickUpdateSkillAction}
                    />
                  </td>
                  <td className="px-4 py-3 text-xs text-text">
                    <QuickEditSelect
                      id={s.id}
                      field="category"
                      value={s.category}
                      options={categoryOptions}
                      save={quickUpdateSkillAction}
                    />
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <QuickToggle
                      id={s.id}
                      field="is_featured"
                      checked={s.is_featured}
                      save={quickUpdateSkillAction}
                      ariaLabel={`Toggle featured for ${s.name}`}
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <EditSkillButton
                        skill={s}
                        categories={categories ?? []}
                        save={updateSkillModalAction.bind(null, s.id)}
                      />
                      <DeleteButton
                        onDelete={deleteSkillAction.bind(null, s.id)}
                        itemName={s.name}
                        confirmMessage={usageWarning(s.id)}
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </AdminTableCard>
      <TablePagination
        basePath={BASE_PATH}
        page={params.page}
        perPage={params.perPage}
        total={total}
        current={current}
      />
    </div>
  );
}

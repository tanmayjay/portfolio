/**
 * Card shell for admin list tables.
 *
 * `overflow-x-auto` (not hidden) so wide tables scroll *inside* the card on
 * narrow screens instead of clipping action columns or pushing the whole
 * page sideways. Tables keep `w-full` and squeeze where they can; columns
 * that can't shrink (nowrap cells, long slugs) trigger the inner scroll.
 */
export function AdminTableCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-[10px] border border-border bg-bg-card">
      {children}
    </div>
  );
}

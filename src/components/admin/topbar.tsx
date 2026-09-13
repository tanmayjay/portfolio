import { Button } from '@/components/ui/button';
import { signOutAction } from '@/app/admin/actions';

export function Topbar({ email, env }: { email: string; env: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-border px-6 py-4 sm:px-8">
      <div className="font-display text-[18px] text-text">Dashboard</div>
      <span className="ml-auto hidden rounded-md border border-border px-2 py-1 font-mono text-[11px] text-text-faint sm:block">
        {email}
      </span>
      <span className="rounded-md border border-border px-2 py-1 font-mono text-[11px] text-text-faint">{env}</span>
      <form action={signOutAction}>
        <Button type="submit" variant="subtle" size="sm">
          Sign out
        </Button>
      </form>
    </div>
  );
}

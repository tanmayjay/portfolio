import { requireAdmin } from '@/lib/auth/require-admin';
import { Sidebar } from '@/components/admin/sidebar';
import { Topbar } from '@/components/admin/topbar';

const env = process.env.VERCEL_ENV ?? 'local';

export default async function AdminAppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();

  return (
    <div className="flex min-h-[calc(100vh-57px)] flex-1">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar email={user.email ?? ''} env={env} />
        <div className="flex-1 px-6 py-8 sm:px-8">{children}</div>
      </div>
    </div>
  );
}

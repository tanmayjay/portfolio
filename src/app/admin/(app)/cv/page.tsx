import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';

import { updateCvAction } from './actions';
import { CvForm } from './cv-form';

export default async function CvAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from('cv_settings').select('*').maybeSingle();

  return (
    <div>
      <AdminPageHeader
        title="CV"
        description="Title, subtitle, PDF (Storage documents/cv/cv.pdf or URL), SEO, indexable"
      />
      <CvForm cv={data} action={updateCvAction} />
    </div>
  );
}

import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';

import { updateCertificationAction } from '../../actions';
import { CertificationForm } from '../../certification-form';

export default async function EditCertificationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('certifications').select('*').eq('id', id).maybeSingle();
  if (!data) notFound();
  return (
    <div>
      <Link href="/admin/certifications" className="text-sm text-text-faint hover:text-text">
        ← Certifications
      </Link>
      <h1 className="mt-2 font-display text-xl text-text">Edit certification</h1>
      <CertificationForm cert={data} action={updateCertificationAction.bind(null, id)} />
    </div>
  );
}

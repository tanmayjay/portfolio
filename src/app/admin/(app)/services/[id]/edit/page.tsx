import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { getSkills } from '@/lib/data/skills';

import { updateServiceAction } from '../../actions';
import { ServiceForm } from '../../service-form';

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();
  const [{ data }, skills, { data: serviceSkills }] = await Promise.all([
    supabase.from('services').select('*').eq('id', id).maybeSingle(),
    getSkills(),
    supabase.from('service_skills').select('skill_id').eq('service_id', id),
  ]);
  if (!data) notFound();
  return (
    <div>
      <Link href="/admin/services" className="text-sm text-text-faint hover:text-text">
        ← Services
      </Link>
      <h1 className="mt-2 font-display text-xl text-text">Edit service</h1>
      <p className="mt-1 text-sm text-text-muted">
        {data.title} · {data.slug}
      </p>
      <ServiceForm
        service={data}
        skills={skills}
        initialSkillIds={(serviceSkills ?? []).map((r) => r.skill_id)}
        action={updateServiceAction.bind(null, id)}
      />
    </div>
  );
}

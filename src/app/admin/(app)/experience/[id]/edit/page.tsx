import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';

import { updateExperienceAction } from '../../actions';
import { ExperienceForm } from '../../experience-form';

export default async function EditExperiencePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('experiences').select('*').eq('id', id).maybeSingle();
  if (!data) notFound();

  return (
    <div>
      <Link href="/admin/experience" className="text-[13px] text-text-faint hover:text-text">
        ← Experience
      </Link>
      <h1 className="mt-2 font-display text-[20px] text-text">Edit experience</h1>
      <p className="mt-1 text-[13px] text-text-muted">{data.company} — {data.position}</p>
      <ExperienceForm experience={data} action={updateExperienceAction.bind(null, id)} />
    </div>
  );
}

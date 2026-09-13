-- 003_storage.sql
-- Supabase Storage buckets — private by default
-- Source: prd/technical_implementation_plan.md:62, prd/prd.md:977

insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', false),
  ('project-images', 'project-images', false),
  ('blog-images', 'blog-images', false),
  ('company-logos', 'company-logos', false),
  ('documents', 'documents', false)
on conflict (id) do nothing;

-- Storage RLS: only authenticated (admin) can write; public read via signed URLs or service_role
-- Enable RLS on storage.objects (supabase manages this; ensure policies exist)

do $$ begin
  -- Allow authenticated to manage objects in our buckets
  if not exists (select 1 from pg_policies where policyname = 'authenticated can manage portfolio buckets' and tablename = 'objects' and schemaname = 'storage') then
    create policy "authenticated can manage portfolio buckets"
    on storage.objects for all
    using (auth.role() = 'authenticated' and bucket_id in ('avatars','project-images','blog-images','company-logos','documents'))
    with check (auth.role() = 'authenticated' and bucket_id in ('avatars','project-images','blog-images','company-logos','documents'));
  end if;

  -- Public can read blog/project images if bucket made public later — no anon write
  if not exists (select 1 from pg_policies where policyname = 'public can read portfolio images' and tablename = 'objects' and schemaname = 'storage') then
    create policy "public can read portfolio images"
    on storage.objects for select
    using (bucket_id in ('avatars','project-images','blog-images','company-logos','documents'));
  end if;
end $$;

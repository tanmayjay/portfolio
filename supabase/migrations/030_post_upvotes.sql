-- 030_post_upvotes.sql
-- Visitor upvotes for blog posts. One vote per visitor per post via
-- voter_hash (SHA-256 of IP + user-agent, computed server-side).
-- All writes go through the toggle Server Action with the
-- service-role client; anon has no direct table access so raw
-- hashes can never be scraped. Public counts are served by the
-- security-definer function below.

create table if not exists post_upvotes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  voter_hash text not null,
  created_at timestamptz not null default now(),
  unique (post_id, voter_hash)
);

create index if not exists idx_post_upvotes_post_id on post_upvotes(post_id);

alter table post_upvotes enable row level security;

-- Admins keep full access; anon gets nothing directly.
create policy "authenticated full access post_upvotes"
  on post_upvotes for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Aggregate counts safe for public consumption (no hashes exposed).
create or replace function public.post_upvote_counts(pids uuid[])
returns table (post_id uuid, upvotes bigint)
language sql
security definer
set search_path = public
as $$
  select pu.post_id, count(*)
  from post_upvotes pu
  where pu.post_id = any(pids)
  group by pu.post_id
$$;

grant execute on function public.post_upvote_counts(uuid[]) to anon, authenticated;

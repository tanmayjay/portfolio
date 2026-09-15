-- 031_integrations.sql
-- Third-party integrations hub (starting with GitHub).
-- The GitHub PAT is encrypted at rest with pgcrypto's pgp_sym_encrypt;
-- the symmetric key lives only in the server-only INTEGRATIONS_ENCRYPTION_KEY
-- env var and is passed per-call — it is never stored in the database.
-- RLS mirrors email_settings: no public access; authenticated (admin) full
-- access. The public homepage reads via the service-role client on the
-- server only, so the token never reaches the browser.

create extension if not exists "pgcrypto";

-- ── integrations ─────────────────────────────────────────────────
create table if not exists integrations (
  id uuid primary key default gen_random_uuid(),
  provider text not null unique,
  username text,
  token_cipher bytea,
  is_connected boolean not null default false,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_integration_provider check (provider in ('github'))
);
drop trigger if exists set_updated_at_integrations on integrations;
create trigger set_updated_at_integrations before update on integrations for each row execute function handle_updated_at();

alter table integrations enable row level security;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'integrations' and policyname = 'authenticated full access integrations') then
    create policy "authenticated full access integrations" on integrations for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
  end if;
end $$;

grant select, insert, update, delete on integrations to authenticated;
grant all on integrations to service_role;

-- ── pgcrypto helpers (called via supabase.rpc from Server Actions / RSC) ──
-- Key is supplied per call from the server-only env var; never stored.
-- Functions pin search_path to public + extensions so the pgcrypto helpers
-- resolve wherever the extension schema lives (Supabase uses `extensions`).

create or replace function set_integration_secret(
  p_provider text,
  p_username text,
  p_token text,
  p_key text
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if p_key is null or p_key = '' then
    raise exception 'Missing encryption key.';
  end if;
  insert into integrations (provider, username, token_cipher, is_connected)
  values (p_provider, nullif(trim(p_username), ''), pgp_sym_encrypt(p_token, p_key), true)
  on conflict (provider) do update set
    username = excluded.username,
    token_cipher = excluded.token_cipher,
    is_connected = true,
    updated_at = now();
end;
$$;

create or replace function get_integration_secret(p_provider text, p_key text)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_cipher bytea;
begin
  if p_key is null or p_key = '' then
    return null;
  end if;
  select token_cipher into v_cipher from integrations where provider = p_provider;
  if v_cipher is null then
    return null;
  end if;
  return pgp_sym_decrypt(v_cipher, p_key);
exception when others then
  return null;
end;
$$;

create or replace function clear_integration_secret(p_provider text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  update integrations
  set token_cipher = null,
      is_connected = false,
      updated_at = now()
  where provider = p_provider;
end;
$$;

revoke all on function set_integration_secret(text, text, text, text) from public, anon;
revoke all on function get_integration_secret(text, text) from public, anon;
revoke all on function clear_integration_secret(text) from public, anon;
grant execute on function set_integration_secret(text, text, text, text) to authenticated, service_role;
grant execute on function get_integration_secret(text, text) to authenticated, service_role;
grant execute on function clear_integration_secret(text) to authenticated, service_role;

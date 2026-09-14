-- 011_email_settings.sql
-- Singleton SMTP configuration for contact-form email notifications.
-- Managed from /admin/settings. RLS: no public access; authenticated
-- (admin) full access, mirroring contact_messages / site_settings.

create table if not exists email_settings (
  id uuid primary key default gen_random_uuid(),
  smtp_host text,
  smtp_port integer not null default 587,
  smtp_user text,
  smtp_pass text,
  smtp_secure boolean not null default false,
  from_email text,
  from_name text,
  notify_email text,
  enabled boolean not null default false,
  updated_at timestamptz not null default now()
);
drop trigger if exists set_updated_at_email_settings on email_settings;
create trigger set_updated_at_email_settings before update on email_settings for each row execute function handle_updated_at();

alter table email_settings enable row level security;

create policy "authenticated full access email_settings" on email_settings for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

grant select, insert, update, delete on email_settings to authenticated;
grant all on email_settings to service_role;

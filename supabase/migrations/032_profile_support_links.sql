-- 032_profile_support_links.sql
-- Buy Me a Coffee + Patreon URLs on the profile singleton.
-- Rendered in the footer and the site-wide support banner above it.
-- Plain public links (no API, no secrets) — covered by existing profiles RLS.

alter table profiles
  add column if not exists buymeacoffee_url text,
  add column if not exists patreon_url text;

comment on column profiles.buymeacoffee_url is 'Buy Me a Coffee page URL, e.g. https://buymeacoffee.com/handle';
comment on column profiles.patreon_url is 'Patreon page URL, e.g. https://patreon.com/handle';

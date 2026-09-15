-- 027_theme_areas.sql
-- Theme splits by area: separate frontend and admin themes, both
-- defaulting to Dark. Base surface/text tokens become customizable
-- alongside the existing accents.

alter table theme_settings add column if not exists area text not null default 'frontend';
alter table theme_settings add column if not exists bg text not null default '#121214';
alter table theme_settings add column if not exists bg_raised text not null default '#17171a';
alter table theme_settings add column if not exists bg_card text not null default '#1b1b1e';
alter table theme_settings add column if not exists border text not null default '#232326';
alter table theme_settings add column if not exists text text not null default '#f4f2ec';
alter table theme_settings add column if not exists text_dim text not null default '#e5e3dd';
alter table theme_settings add column if not exists text_muted text not null default '#a9a7a0';
alter table theme_settings add column if not exists text_faint text not null default '#6f6d68';

-- Legacy singleton row becomes the frontend theme.
update theme_settings set area = 'frontend' where area <> 'admin';

alter table theme_settings add constraint theme_settings_area_unique unique (area);

-- Admin starts as a copy of the frontend theme (Dark by default).
insert into theme_settings (
  area, bg_base, accent_about, accent_experience, accent_services,
  accent_products, accent_blog, cta_green,
  bg, bg_raised, bg_card, border, text, text_dim, text_muted, text_faint
)
select
  'admin', bg_base, accent_about, accent_experience, accent_services,
  accent_products, accent_blog, cta_green,
  bg, bg_raised, bg_card, border, text, text_dim, text_muted, text_faint
from theme_settings where area = 'frontend' limit 1
on conflict (area) do nothing;

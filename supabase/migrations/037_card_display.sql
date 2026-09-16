-- 037_card_display.sql
-- Editor-style card display fields.
-- card_filename: optional filename in the card title bar
-- (e.g. saas.ts). Empty falls back to slug + extension.
-- show_image: when false the generative line-art shows even if a
-- cover image is uploaded.

alter table services add column if not exists card_filename text;
alter table projects add column if not exists card_filename text;
alter table products add column if not exists card_filename text;
alter table posts add column if not exists card_filename text;

alter table services add column if not exists show_image boolean not null default true;
alter table projects add column if not exists show_image boolean not null default true;
alter table products add column if not exists show_image boolean not null default true;
alter table posts add column if not exists show_image boolean not null default true;

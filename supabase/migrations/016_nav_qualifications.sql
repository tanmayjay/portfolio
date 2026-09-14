-- 016_nav_qualifications.sql
-- Split menu: Education (labeled Qualifications) + Skills as separate items.
-- Order updates only touch rows still on the old default scheme, so custom
-- admin reordering is never clobbered. Insert is skipped when #education
-- already exists.

update navigation_items set display_order = 7 where href = '/cv' and display_order = 6;
update navigation_items set display_order = 6 where href = '#blog' and display_order = 5;
update navigation_items set display_order = 5 where href = '#services' and display_order = 4;
update navigation_items set display_order = 4 where href = '#skills' and display_order = 3;

insert into navigation_items (label, href, item_type, display_order, is_visible, open_in_new_tab)
select 'Qualifications', '#education', 'anchor', 3, true, false
where not exists (select 1 from navigation_items where href = '#education');

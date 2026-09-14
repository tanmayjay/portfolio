-- 019_nav_qualifications_hash.sql
-- The Qualifications menu item routes to #qualifications (was #education),
-- matching the homepage section id.

update navigation_items set href = '#qualifications'
where href = '#education' and label = 'Qualifications';

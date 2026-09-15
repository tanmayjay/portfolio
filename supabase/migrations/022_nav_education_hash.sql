-- 022_nav_education_hash.sql
-- The Qualifications menu item routes to #education (was #qualifications),
-- matching the split homepage education section. Only touches the managed
-- row, so custom admin labels/hrefs are never clobbered.

update navigation_items set href = '#education'
where href = '#qualifications' and label = 'Qualifications';

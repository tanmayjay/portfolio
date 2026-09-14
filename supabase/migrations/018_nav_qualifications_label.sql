-- 018_nav_qualifications_label.sql
-- Menu/eyebrow wording is "Qualifications"; the section heading reads
-- "Education". Renames only the row this series manages, so custom
-- admin labels are untouched.

update navigation_items set label = 'Qualifications'
where href = '#education' and label = 'Education';

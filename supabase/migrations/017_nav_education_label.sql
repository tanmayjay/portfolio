-- 017_nav_education_label.sql
-- Label the #education menu item "Education" (was "Qualifications").
-- Only touches the row we created, so custom admin labels are untouched.

update navigation_items set label = 'Education'
where href = '#education' and label = 'Qualifications';

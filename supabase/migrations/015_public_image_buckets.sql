-- 015_public_image_buckets.sql
-- Project / service / product images and company/education logos are rendered
-- via plain <img> with getPublicUrl() (src/app/page.tsx, projects/, products/).
-- Like blog-images (014), these buckets were created private in 003, so public
-- URLs 403. Make them public; uploads stay admin-only via existing policies.
-- documents/ stays private (CV PDF via signed URLs).

update storage.buckets set public = true where id in ('project-images', 'company-logos');

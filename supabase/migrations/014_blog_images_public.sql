-- 014_blog_images_public.sql
-- Blog images are public content rendered via plain <img> with getPublicUrl()
-- (src/app/blog/page.tsx, src/app/blog/[slug]/page.tsx, 013_ai_first_post.sql).
-- 003_storage.sql created the bucket private, so public URLs 403.
-- Make blog-images public; uploads stay admin-only via existing storage policies.

update storage.buckets set public = true where id = 'blog-images';

-- 015_storage_public_avatars.sql
-- Cover/profile images need to be publicly readable so the homepage
-- can render them with a plain <img>. Avatars was private — the
-- hero's cover falls back to a local 127.0.0.1 URL that 403s.

update storage.buckets set public = true where id = 'avatars';

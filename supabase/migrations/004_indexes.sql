-- 004_indexes.sql
-- Performance indexes per prd/technical_implementation_plan.md:682

create index if not exists idx_posts_slug on posts(slug);
create index if not exists idx_posts_status on posts(status);
create index if not exists idx_posts_published_at on posts(published_at desc);
create index if not exists idx_posts_status_published_at on posts(status, published_at desc) where status = 'published';
create index if not exists idx_posts_created_at on posts(created_at desc);

create index if not exists idx_projects_slug on projects(slug);
create index if not exists idx_projects_featured on projects(is_featured);
create index if not exists idx_projects_display_order on projects(display_order);

create index if not exists idx_services_slug on services(slug);
create index if not exists idx_services_featured on services(is_featured);
create index if not exists idx_services_display_order on services(display_order);

create index if not exists idx_products_slug on products(slug);
create index if not exists idx_products_featured on products(is_featured);
create index if not exists idx_products_display_order on products(display_order);
create index if not exists idx_products_status on products(status);

create index if not exists idx_experiences_display_order on experiences(display_order);
create index if not exists idx_experiences_start_date on experiences(start_date desc);
create index if not exists idx_experiences_is_current on experiences(is_current);

create index if not exists idx_education_display_order on education(display_order);

create index if not exists idx_skills_category on skills(category);
create index if not exists idx_skills_display_order on skills(display_order);
create index if not exists idx_skills_featured on skills(is_featured);

create index if not exists idx_categories_slug on categories(slug);
create index if not exists idx_tags_slug on tags(slug);

create index if not exists idx_contact_status on contact_messages(status);
create index if not exists idx_contact_created_at on contact_messages(created_at desc);

create index if not exists idx_navigation_display_order on navigation_items(display_order);
create index if not exists idx_navigation_visible on navigation_items(is_visible);

create index if not exists idx_certifications_display_order on certifications(display_order);

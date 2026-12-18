-- =============================================================================
-- Great Popular Band — Supabase Postgres Schema, RLS Policies, Storage & Seed
-- Run this script once in Supabase Dashboard -> SQL Editor
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Timestamp helper trigger
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. Admin Users (linked 1:1 with auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  role text not null default 'admin' check (role in ('admin', 'editor')),
  title text not null default 'Editorial Team',
  bio text not null default 'Wedding procession and royal Baraat specialists sharing heritage insights, planning guides, and celebration stories since 1990.',
  avatar_url text not null default '/image.png',
  is_active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger admin_users_set_updated_at
  before update on public.admin_users
  for each row execute function public.set_updated_at();

alter table public.admin_users enable row level security;

create policy "admin_users_select_own"
  on public.admin_users
  for select
  to authenticated
  using (id = (select auth.uid()));

create policy "admin_users_update_own"
  on public.admin_users
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Allow bootstrap insert only when 0 admins exist; enforced by trigger below
create or replace function public.enforce_single_admin_bootstrap()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.admin_users) then
    raise exception 'Admin account already exists. Sign in with an existing admin.';
  end if;
  return new;
end;
$$;

create policy "admin_users_insert_self"
  on public.admin_users
  for insert
  to authenticated
  with check (id = (select auth.uid()));

create trigger admin_users_bootstrap_guard
  before insert on public.admin_users
  for each row execute function public.enforce_single_admin_bootstrap();

-- Public boolean helper for /admin/login setup detection (returns only true/false)
create or replace function public.needs_admin_setup()
returns boolean
language sql
security definer
set search_path = ''
as $$
  select not exists (select 1 from public.admin_users);
$$;

grant execute on function public.needs_admin_setup() to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 3. Categories & Tags
-- -----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  seo_title text not null default '',
  seo_description text not null default '',
  cover_image text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

alter table public.categories enable row level security;

create policy "categories_public_select"
  on public.categories
  for select
  to anon, authenticated
  using (true);

create policy "categories_admin_all"
  on public.categories
  for all
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  )
  with check (
    exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  );

create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger tags_set_updated_at
  before update on public.tags
  for each row execute function public.set_updated_at();

alter table public.tags enable row level security;

create policy "tags_public_select"
  on public.tags
  for select
  to anon, authenticated
  using (true);

create policy "tags_admin_all"
  on public.tags
  for all
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  )
  with check (
    exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  );

-- -----------------------------------------------------------------------------
-- 4. Media Assets
-- -----------------------------------------------------------------------------
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  filename text not null,
  original_name text not null,
  mime_type text not null,
  size bigint not null default 0,
  width integer,
  height integer,
  alt_text text not null default '',
  caption text not null default '',
  storage_provider text not null default 'supabase',
  storage_path text not null default '',
  url text not null,
  uploaded_by uuid references public.admin_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists media_assets_created_at_idx on public.media_assets (created_at desc);
create index if not exists media_assets_uploaded_by_idx on public.media_assets (uploaded_by);

create trigger media_assets_set_updated_at
  before update on public.media_assets
  for each row execute function public.set_updated_at();

alter table public.media_assets enable row level security;

create policy "media_assets_admin_all"
  on public.media_assets
  for all
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  )
  with check (
    exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  );

-- -----------------------------------------------------------------------------
-- 5. Blog Posts
-- -----------------------------------------------------------------------------
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content_html text not null default '',
  content_json jsonb,
  featured_image jsonb not null default '{"url":"","alt":"","caption":"","mediaId":null}'::jsonb,
  category_id uuid references public.categories(id) on delete set null,
  tag_ids uuid[] not null default '{}',
  author_id uuid references public.admin_users(id) on delete set null,
  author_name text not null default 'Great Popular Band Editorial',
  author_role text not null default 'Royal Baraat Specialists',
  author_bio text not null default 'Serving royal Indian Baraats since 1990 with Punjabi Dhol, brass bands, DJ on Wheels, vintage cars, and heritage baggis.',
  status text not null default 'draft' check (status in ('draft', 'published', 'scheduled', 'unpublished')),
  published_at timestamptz,
  scheduled_for timestamptz,
  is_featured boolean not null default false,
  reading_time_minutes integer not null default 1,
  word_count integer not null default 0,
  headings jsonb not null default '[]'::jsonb,
  seo jsonb not null default '{"metaTitle":"","metaDescription":"","focusKeyword":"","keywords":[],"canonicalUrl":"","ogTitle":"","ogDescription":"","ogImage":"","twitterTitle":"","twitterDescription":"","twitterImage":"","noIndex":false,"noFollow":false}'::jsonb,
  preview_token text,
  views_count integer not null default 0,
  created_by uuid references public.admin_users(id) on delete set null,
  updated_by uuid references public.admin_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists blog_posts_status_pub_idx on public.blog_posts (status, published_at desc);
create index if not exists blog_posts_category_id_idx on public.blog_posts (category_id);
create index if not exists blog_posts_author_id_idx on public.blog_posts (author_id);
create index if not exists blog_posts_tag_ids_gin_idx on public.blog_posts using gin (tag_ids);
create index if not exists blog_posts_scheduled_idx on public.blog_posts (scheduled_for) where status = 'scheduled';

create trigger blog_posts_set_updated_at
  before update on public.blog_posts
  for each row execute function public.set_updated_at();

alter table public.blog_posts enable row level security;

-- Public can read published posts, due scheduled posts, or posts accessed with matching preview_token
create policy "blog_posts_public_select"
  on public.blog_posts
  for select
  to anon, authenticated
  using (
    status = 'published'
    or (status = 'scheduled' and scheduled_for <= now())
    or exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
    or (
      preview_token is not null
      and preview_token = coalesce(
        nullif(current_setting('request.headers', true)::jsonb ->> 'x-preview-token', ''),
        ''
      )
    )
  );

create policy "blog_posts_admin_insert"
  on public.blog_posts
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  );

create policy "blog_posts_admin_update"
  on public.blog_posts
  for update
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  )
  with check (
    exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  );

create policy "blog_posts_admin_delete"
  on public.blog_posts
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  );

-- Safe view counter RPC (only increments published/due articles)
create or replace function public.increment_blog_views(post_slug text)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.blog_posts
  set views_count = views_count + 1
  where slug = post_slug
    and (status = 'published' or (status = 'scheduled' and scheduled_for <= now()));
$$;

grant execute on function public.increment_blog_views(text) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 6. Global SEO Site Settings
-- -----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique default 'global',
  site_name text not null default 'Great Popular Band',
  site_url text not null default 'https://www.greatpopularband.com',
  blog_title text not null default 'Royal Baraat & Wedding Celebrations Journal',
  blog_description text not null default 'Expert wedding Baraat guides, Punjabi Dhol traditions, DJ on Wheels ideas, vintage car entries, and royal celebration inspiration from Great Popular Band.',
  default_meta_title text not null default 'Great Popular Band Blog | Royal Wedding Baraat & Event Guides',
  default_meta_description text not null default 'Discover wedding procession tips, Punjabi Dhol inspiration, royal baggi arrival ideas, and Baraat planning guides by Great Popular Band.',
  default_keywords text[] not null default array[
    'Indian wedding band',
    'baraat band Dehradun',
    'Punjabi dhol wedding',
    'DJ on wheels',
    'royal baggi wedding entry',
    'vintage car baraat'
  ],
  default_og_image text not null default 'https://cdn.corenexis.com/files/c/6192992720.jpg',
  twitter_handle text not null default '',
  organization_name text not null default 'Great Popular Band',
  organization_logo text not null default '/image.png',
  contact_phone text not null default '+91 86309 20806',
  contact_email text not null default 'greatpopularbanddehradun@gmail.com',
  posts_per_page integer not null default 9 check (posts_per_page between 3 and 24),
  robots_index_site boolean not null default true,
  updated_by uuid references public.admin_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

create policy "site_settings_public_select"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

create policy "site_settings_admin_all"
  on public.site_settings
  for all
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  )
  with check (
    exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  );

-- -----------------------------------------------------------------------------
-- 7. Website Image Management Registry
-- -----------------------------------------------------------------------------
create table if not exists public.website_images (
  id uuid primary key default gen_random_uuid(),
  image_key text not null unique,
  image_name text not null,
  page_name text not null check (page_name in ('Homepage', 'About Us', 'Services', 'Gallery', 'Testimonials', 'Contact', 'Other Pages')),
  section_name text not null,
  preview_path text not null default '/',
  image_type text not null check (image_type in ('hero-background', 'content-image', 'service-card', 'gallery-item', 'video-poster', 'logo', 'seo-og')),
  desktop_image_url text not null,
  mobile_image_url text not null default '',
  alt_text text not null default '',
  caption text not null default '',
  width integer,
  height integer,
  format text not null default 'JPG',
  object_fit text not null default 'cover' check (object_fit in ('cover', 'contain', 'fill', 'scale-down', 'none')),
  object_position text not null default 'center center',
  focal_point jsonb not null default '{"x":50,"y":50}'::jsonb,
  status text not null default 'published' check (status in ('published', 'draft_pending', 'archived')),
  draft jsonb,
  history jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  last_published_at timestamptz not null default now(),
  updated_by uuid references public.admin_users(id) on delete set null,
  updated_by_name text not null default 'System Seed',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists website_images_page_sort_idx on public.website_images (page_name, sort_order);

create trigger website_images_set_updated_at
  before update on public.website_images
  for each row execute function public.set_updated_at();

alter table public.website_images enable row level security;

create policy "website_images_public_select"
  on public.website_images
  for select
  to anon, authenticated
  using (status <> 'archived');

create policy "website_images_admin_all"
  on public.website_images
  for all
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  )
  with check (
    exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  );

-- -----------------------------------------------------------------------------
-- 8. Storage Bucket (website-media) + RLS Policies
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('website-media', 'website-media', true)
on conflict (id) do nothing;

drop policy if exists "website_media_public_read" on storage.objects;
create policy "website_media_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'website-media');

drop policy if exists "website_media_admin_insert" on storage.objects;
create policy "website_media_admin_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'website-media'
    and exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  );

drop policy if exists "website_media_admin_update" on storage.objects;
create policy "website_media_admin_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'website-media'
    and exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  )
  with check (
    bucket_id = 'website-media'
    and exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  );

drop policy if exists "website_media_admin_delete" on storage.objects;
create policy "website_media_admin_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'website-media'
    and exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.is_active = true
    )
  );

-- -----------------------------------------------------------------------------
-- 9. Seed Default Categories, Global Settings & 66 Website Image Slots
-- -----------------------------------------------------------------------------
insert into public.categories (name, slug, description, seo_title, seo_description, sort_order)
values
  ('Royal Baraat Guides', 'royal-baraat-guides', 'Complete planning guides for grand Indian wedding baraat processions, timelines, and entertainment.', 'Royal Baraat Planning Guides | Great Popular Band', 'Expert baraat planning tips, timeline checklists, and procession ideas for Indian weddings.', 1),
  ('Punjabi Dhol & Live Band', 'punjabi-dhol-live-band', 'Traditions, playlists, and performance insights for energetic Punjabi Dhol artists and brass wedding bands.', 'Punjabi Dhol & Wedding Band Guides | Great Popular Band', 'Explore Punjabi Dhol rhythms, live wedding band selections, and baraat music traditions.', 2),
  ('DJ On Wheels & Effects', 'dj-on-wheels-effects', 'Mobile DJ setups, cold pyros, CO2 confetti cannons, and modern lighting spectacles for evening processions.', 'DJ On Wheels & Special Effects | Great Popular Band', 'Plan a high-energy baraat with DJ on Wheels, umbrella lights, cold pyros, and CO2 effects.', 3),
  ('Vintage Cars & Baggi Arrivals', 'vintage-cars-baggi-arrivals', 'Royal groom entry inspiration featuring decorated vintage cars, heritage baggis, and horses.', 'Vintage Car & Royal Baggi Entries | Great Popular Band', 'Ideas for regal groom entries with decorated vintage cars, royal baggis, and ceremonial horses.', 4)
on conflict (slug) do nothing;

insert into public.site_settings (key)
values ('global')
on conflict (key) do nothing;

insert into public.website_images (image_key, image_name, page_name, section_name, preview_path, image_type, desktop_image_url, alt_text, caption, format, sort_order)
values
  ('homepage.hero.slide1', 'Hero Slide 1 — Premier Baraat Entertainment', 'Homepage', 'Hero Carousel', '/', 'hero-background', 'https://cdn.corenexis.com/files/c/6192992720.jpg', 'India''s Premier Wedding Baraat Entertainment by Great Popular Band', '', 'JPG', 1),
  ('homepage.hero.slide2', 'Hero Slide 2 — Royal Baggi Entrances', 'Homepage', 'Hero Carousel', '/', 'hero-background', 'https://cdn.corenexis.com/files/c/9651884720.jpg', 'Royal Baggi Entrances and decorated horses', '', 'JPG', 2),
  ('homepage.hero.slide3', 'Hero Slide 3 — Punjabi Dhol Beats', 'Homepage', 'Hero Carousel', '/', 'hero-background', 'https://cdn.corenexis.com/files/c/8434546720.jpg', 'Energetic Punjabi Dhol performers at a wedding baraat', '', 'JPG', 3),
  ('homepage.hero.slide4', 'Hero Slide 4 — DJ On Wheels', 'Homepage', 'Hero Carousel', '/', 'hero-background', 'https://cdn.corenexis.com/files/c/2731234720.jpg', 'DJ On Wheels mobile wedding procession setup', '', 'JPG', 4),
  ('homepage.hero.slide5', 'Hero Slide 5 — Vintage Car Style', 'Homepage', 'Hero Carousel', '/', 'hero-background', 'https://cdn.corenexis.com/files/c/4486925720.jpg', 'Decorated vintage car for groom wedding entry', '', 'JPG', 5),
  ('homepage.whyus.image', 'Homepage Why Us — Dhol Performance', 'Homepage', 'Why Great Popular Band', '/', 'content-image', 'https://cdn.corenexis.com/files/c/4531786720.jpg', 'Dhol performance', '', 'JPG', 6),
  ('about.story.image', 'About Us — Our Story Wedding Team', 'About Us', 'Who We Are', '/about', 'content-image', 'https://cdn.corenexis.com/files/c/4531786720.jpg', 'Wedding team', '', 'JPG', 10),
  ('services.wedding-band-teams', 'Service Card — Wedding Band Teams', 'Services', 'Service Cards', '/services', 'service-card', 'https://cdn.corenexis.com/files/c/4437255720.jpg', 'Wedding Band Teams', '', 'JPG', 20),
  ('services.punjabi-dhol', 'Service Card — Punjabi Dhol', 'Services', 'Service Cards', '/services', 'service-card', 'https://cdn.corenexis.com/files/c/5833681720.jpg', 'Punjabi Dhol', '', 'JPG', 21),
  ('services.dj-on-wheels', 'Service Card — DJ On Wheels', 'Services', 'Service Cards', '/services', 'service-card', 'https://cdn.corenexis.com/files/c/5783524720.jpg', 'DJ On Wheels', '', 'JPG', 22),
  ('services.vintage-cars', 'Service Card — Vintage Cars', 'Services', 'Service Cards', '/services', 'service-card', 'https://cdn.corenexis.com/files/c/3589455720.jpg', 'Vintage Cars', '', 'JPG', 23),
  ('services.royal-baggi-horses', 'Service Card — Royal Baggi & Horses', 'Services', 'Service Cards', '/services', 'service-card', 'https://cdn.corenexis.com/f/bWprjXNA3sG.jpg', 'Royal Baggi & Horses', '', 'JPG', 24),
  ('services.umbrella-lights', 'Service Card — Umbrella Lights', 'Services', 'Service Cards', '/services', 'service-card', 'https://cdn.corenexis.com/files/c/2297369720.jpg', 'Umbrella Lights', '', 'JPG', 25),
  ('services.special-effects', 'Service Card — Special Effects', 'Services', 'Service Cards', '/services', 'service-card', 'https://cdn.corenexis.com/files/c/4947476720.jpg', 'Special Effects', '', 'JPG', 26),
  ('services.relationship-managers', 'Service Card — Relationship Managers', 'Services', 'Service Cards', '/services', 'service-card', 'https://cdn.corenexis.com/files/c/8614841720.jpg', 'Relationship Managers', '', 'JPG', 27),
  ('gallery.featured.reception-lounge', 'Gallery Featured — Romantic Reception Lounge', 'Gallery', 'Featured Gallery & Homepage Slider', '/gallery', 'gallery-item', 'https://cdn.corenexis.com/files/c/1666331720.jpg', 'Romantic reception lounge', 'Romantic reception lounge', 'JPG', 30),
  ('gallery.band.1', 'Band Celebration Photo 1', 'Gallery', 'Homepage Slider & Band Gallery', '/gallery', 'gallery-item', '/band/one.jpg', 'Band celebration 1', 'Band celebration 1', 'JPG', 31),
  ('gallery.band.2', 'Band Celebration Photo 2', 'Gallery', 'Homepage Slider & Band Gallery', '/gallery', 'gallery-item', '/band/two.jpg', 'Band celebration 2', 'Band celebration 2', 'JPG', 32),
  ('gallery.band.3', 'Band Celebration Photo 3', 'Gallery', 'Homepage Slider & Band Gallery', '/gallery', 'gallery-item', '/band/three.jpg', 'Band celebration 3', 'Band celebration 3', 'JPG', 33),
  ('gallery.band.4', 'Band Celebration Photo 4', 'Gallery', 'Homepage Slider & Band Gallery', '/gallery', 'gallery-item', '/band/four.jpg', 'Band celebration 4', 'Band celebration 4', 'JPG', 34),
  ('gallery.band.5', 'Band Celebration Photo 5', 'Gallery', 'Homepage Slider & Band Gallery', '/gallery', 'gallery-item', '/band/five.jpg', 'Band celebration 5', 'Band celebration 5', 'JPG', 35),
  ('gallery.band.6', 'Band Celebration Photo 6', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/six.jpg', 'Band celebration 6', 'Band celebration 6', 'JPG', 36),
  ('gallery.band.7', 'Band Celebration Photo 7', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/seven.jpg', 'Band celebration 7', 'Band celebration 7', 'JPG', 37),
  ('gallery.band.8', 'Band Celebration Photo 8', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/eight.jpg', 'Band celebration 8', 'Band celebration 8', 'JPG', 38),
  ('gallery.band.9', 'Band Celebration Photo 9', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/nine.jpg', 'Band celebration 9', 'Band celebration 9', 'JPG', 39),
  ('gallery.band.10', 'Band Celebration Photo 10', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/ten.jpg', 'Band celebration 10', 'Band celebration 10', 'JPG', 40),
  ('gallery.band.11', 'Band Celebration Photo 11', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/eleven.jpg', 'Band celebration 11', 'Band celebration 11', 'JPG', 41),
  ('gallery.band.12', 'Band Celebration Photo 12', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/twelve.jpg', 'Band celebration 12', 'Band celebration 12', 'JPG', 42),
  ('gallery.band.13', 'Band Celebration Photo 13', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/thirteen.jpg', 'Band celebration 13', 'Band celebration 13', 'JPG', 43),
  ('gallery.band.14', 'Band Celebration Photo 14', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/fourteen.jpg', 'Band celebration 14', 'Band celebration 14', 'JPG', 44),
  ('gallery.band.15', 'Band Celebration Photo 15', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/fifteen.jpg', 'Band celebration 15', 'Band celebration 15', 'JPG', 45),
  ('gallery.band.16', 'Band Celebration Photo 16', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/sixteen.jpg', 'Band celebration 16', 'Band celebration 16', 'JPG', 46),
  ('gallery.band.17', 'Band Celebration Photo 17', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/seventeen.jpg', 'Band celebration 17', 'Band celebration 17', 'JPG', 47),
  ('gallery.band.18', 'Band Celebration Photo 18', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/eighteen.jpg', 'Band celebration 18', 'Band celebration 18', 'JPG', 48),
  ('gallery.band.19', 'Band Celebration Photo 19', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/nineteen.jpg', 'Band celebration 19', 'Band celebration 19', 'JPG', 49),
  ('gallery.band.20', 'Band Celebration Photo 20', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/twenty.jpg', 'Band celebration 20', 'Band celebration 20', 'JPG', 50),
  ('gallery.band.21', 'Band Celebration Photo 21', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/twenty-one.jpg', 'Band celebration 21', 'Band celebration 21', 'JPG', 51),
  ('gallery.band.22', 'Band Celebration Photo 22', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/twenty-two.jpg', 'Band celebration 22', 'Band celebration 22', 'JPG', 52),
  ('gallery.band.23', 'Band Celebration Photo 23', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/twenty-three.jpg', 'Band celebration 23', 'Band celebration 23', 'JPG', 53),
  ('gallery.band.24', 'Band Celebration Photo 24', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/twenty-four.jpg', 'Band celebration 24', 'Band celebration 24', 'JPG', 54),
  ('gallery.band.25', 'Band Celebration Photo 25', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/twenty-five.jpg', 'Band celebration 25', 'Band celebration 25', 'JPG', 55),
  ('gallery.band.26', 'Band Celebration Photo 26', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/twenty-six.jpg', 'Band celebration 26', 'Band celebration 26', 'JPG', 56),
  ('gallery.band.27', 'Band Celebration Photo 27', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/twenty-seven.jpg', 'Band celebration 27', 'Band celebration 27', 'JPG', 57),
  ('gallery.band.28', 'Band Celebration Photo 28', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/twenty-eight.jpg', 'Band celebration 28', 'Band celebration 28', 'JPG', 58),
  ('gallery.band.29', 'Band Celebration Photo 29', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/twenty-nine.jpg', 'Band celebration 29', 'Band celebration 29', 'JPG', 59),
  ('gallery.band.30', 'Band Celebration Photo 30', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/thirty.jpg', 'Band celebration 30', 'Band celebration 30', 'JPG', 60),
  ('gallery.band.31', 'Band Celebration Photo 31', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/thirty-one.jpg', 'Band celebration 31', 'Band celebration 31', 'JPG', 61),
  ('gallery.band.32', 'Band Celebration Photo 32', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/thirty-two.jpg', 'Band celebration 32', 'Band celebration 32', 'JPG', 62),
  ('gallery.band.33', 'Band Celebration Photo 33', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/thirty-three.jpg', 'Band celebration 33', 'Band celebration 33', 'JPG', 63),
  ('gallery.band.34', 'Band Celebration Photo 34', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/thirty-four.jpg', 'Band celebration 34', 'Band celebration 34', 'JPG', 64),
  ('gallery.band.35', 'Band Celebration Photo 35', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/thirty-five.jpg', 'Band celebration 35', 'Band celebration 35', 'JPG', 65),
  ('gallery.band.36', 'Band Celebration Photo 36', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/thirty-six.jpg', 'Band celebration 36', 'Band celebration 36', 'JPG', 66),
  ('gallery.band.37', 'Band Celebration Photo 37', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/thirty-seven.jpg', 'Band celebration 37', 'Band celebration 37', 'JPG', 67),
  ('gallery.band.38', 'Band Celebration Photo 38', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/thirty-eight.jpg', 'Band celebration 38', 'Band celebration 38', 'JPG', 68),
  ('gallery.band.39', 'Band Celebration Photo 39', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/thirty-nine.jpg', 'Band celebration 39', 'Band celebration 39', 'JPG', 69),
  ('gallery.band.40', 'Band Celebration Photo 40', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/forty.jpg', 'Band celebration 40', 'Band celebration 40', 'JPG', 70),
  ('gallery.band.41', 'Band Celebration Photo 41', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/forty-one.jpg', 'Band celebration 41', 'Band celebration 41', 'JPG', 71),
  ('gallery.band.42', 'Band Celebration Photo 42', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/forty-two.jpg', 'Band celebration 42', 'Band celebration 42', 'JPG', 72),
  ('gallery.band.43', 'Band Celebration Photo 43', 'Gallery', 'Band Gallery Grid', '/gallery', 'gallery-item', '/band/forty-three.jpg', 'Band celebration 43', 'Band celebration 43', 'JPG', 73),
  ('gallery.video.baraat-highlights.poster', 'Video Poster — Grand Baraat Highlights', 'Gallery', 'Video Gallery Posters', '/gallery', 'video-poster', '/band/one.jpg', 'Grand Baraat Highlights', '', 'JPG', 90),
  ('gallery.video.celebration-dance.poster', 'Video Poster — Celebration Dance Reel', 'Gallery', 'Video Gallery Posters', '/gallery', 'video-poster', '/band/two.jpg', 'Celebration Dance Reel', '', 'JPG', 91),
  ('gallery.video.evening-festivities.poster', 'Video Poster — Evening Festivities', 'Gallery', 'Video Gallery Posters', '/gallery', 'video-poster', '/band/three.jpg', 'Evening Festivities', '', 'JPG', 92),
  ('global.navbar.logo', 'Header Navbar Brand Logo (Desktop)', 'Other Pages', 'Navigation Header', '/', 'logo', '/image.png', 'Great Popular Band logo', '', 'PNG', 100),
  ('global.navbar.mobileLogo', 'Mobile Drawer Brand Logo', 'Other Pages', 'Navigation Mobile Drawer', '/', 'logo', '/logo.jpeg', 'Great Popular Band logo', '', 'JPEG', 101),
  ('global.footer.logo', 'Footer Brand Logo', 'Other Pages', 'Website Footer', '/', 'logo', '/image.png', 'Great Popular Band logo', '', 'PNG', 102),
  ('global.seo.ogDefault', 'Default Website Open Graph Banner', 'Other Pages', 'SEO Social Share Meta', '/', 'seo-og', 'https://cdn.corenexis.com/files/c/6192992720.jpg', 'Great Popular Band Royal Baraat Celebration', '', 'JPG', 103)
on conflict (image_key) do nothing;

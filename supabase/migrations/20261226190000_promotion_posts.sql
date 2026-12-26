create table if not exists public.promotion_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  image_url text,
  target_district_ids uuid[] not null default '{}',
  target_all_districts boolean not null default true,
  status text not null default 'published' check (status in ('draft','published','archived')),
  published_at timestamptz,
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists promotion_posts_status_published_idx on public.promotion_posts(status,published_at desc);
create table if not exists public.promotion_post_reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.promotion_posts(id) on delete cascade,
  representative_id uuid not null references public.representatives(id) on delete cascade,
  district_id uuid,
  group_name text,
  platform text not null default 'facebook' check (platform in ('facebook','whatsapp','other')),
  post_url text,
  screenshot_url text,
  note text,
  reported_at timestamptz not null default now(),
  review_status text not null default 'submitted' check (review_status in ('submitted','approved','rejected'))
);
create index if not exists promotion_reports_rep_date_idx on public.promotion_post_reports(representative_id,reported_at desc);
create index if not exists promotion_reports_post_idx on public.promotion_post_reports(post_id);
alter table public.promotion_posts enable row level security;
alter table public.promotion_post_reports enable row level security;
revoke all on public.promotion_posts, public.promotion_post_reports from anon, authenticated;
grant all on public.promotion_posts, public.promotion_post_reports to service_role;

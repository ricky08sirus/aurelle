-- Run once in Supabase: SQL Editor -> New query -> paste -> Run

create table if not exists banners (
  id uuid primary key default gen_random_uuid(),

  -- Images: R2 keys, e.g. "images/banners/<hex>.webp" (not full URLs)
  image_key text not null,          -- desktop / tablet image
  mobile_image_key text,            -- optional phone image
  video_key text,                   -- optional short looping video
  

  -- Content
  alt text not null default '',     -- for screen readers and Google
  link_url text,                    -- optional page to open on click

  -- Display
  sort_order integer not null default 0,   -- lowest shows first
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists banners_active_sort_idx on banners (is_active, sort_order);

-- Keep Supabase's public API away from this table (the backend connects directly)
alter table banners enable row level security;
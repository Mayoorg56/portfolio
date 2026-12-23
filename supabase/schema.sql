-- ==============================================================================
-- Mayoor C N Personal Portfolio - Supabase PostgreSQL Schema & Storage Setup
-- Run this entire script inside Supabase Dashboard -> SQL Editor
-- ==============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------------------
-- Helper function: auto-update `updated_at` timestamp
-- ------------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ------------------------------------------------------------------------------
-- Helper function: verify authenticated admin user
-- When public signups are disabled in Supabase Auth, only your created admin
-- account exists in auth.users. You can also tighten this to a specific email
-- if desired (e.g., auth.jwt() ->> 'email' = 'mayoorcn.07@gmail.com').
-- ------------------------------------------------------------------------------
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
as $$
  select auth.role() = 'authenticated';
$$;

-- ------------------------------------------------------------------------------
-- 1. Profile & About Me (Single row keyed by fixed id = 'main')
-- ------------------------------------------------------------------------------
create table if not exists public.portfolio_profile (
  id text primary key default 'main',
  full_name text not null,
  headline text not null,
  tagline text not null,
  about_summary text not null,
  career_objective text not null default '',
  location text not null default '',
  email text not null default '',
  phone text not null default '',
  show_phone_publicly boolean not null default false,
  availability_badge text not null default 'Open to Internships & Collaborations',
  profile_image_url text,
  profile_image_path text,
  resume_pdf_url text,
  resume_pdf_path text,
  resume_updated_at timestamptz,
  languages text[] not null default '{}',
  interests text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_portfolio_profile_updated_at on public.portfolio_profile;
create trigger set_portfolio_profile_updated_at
  before update on public.portfolio_profile
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 2. Education
-- ------------------------------------------------------------------------------
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  degree text not null,
  field_of_study text not null default '',
  institution text not null,
  location text not null default '',
  period text not null,
  description text not null default '',
  grade_or_status text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 3. Skills
-- ------------------------------------------------------------------------------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (
    category in (
      'Programming',
      'Web Development',
      'Electronics',
      'Productivity',
      'AI & Creative',
      'Soft Skills',
      'Other'
    )
  ),
  level text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 4. Projects
-- ------------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  description text not null,
  technologies text[] not null default '{}',
  image_url text,
  image_path text,
  live_url text,
  repo_url text,
  featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
  before update on public.projects
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 5. Certificates (Supports Image + PDF + Verification URL)
-- ------------------------------------------------------------------------------
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuing_organization text not null,
  completion_date text not null default '',
  description text not null default '',
  verification_url text,
  image_url text,
  image_path text,
  pdf_url text,
  pdf_path text,
  featured boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_certificates_updated_at on public.certificates;
create trigger set_certificates_updated_at
  before update on public.certificates
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 6. Achievements & Activities
-- ------------------------------------------------------------------------------
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text not null default '',
  date_label text not null default '',
  category text not null default 'Achievement',
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 7. Social Links
-- ------------------------------------------------------------------------------
create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  label text not null,
  url text not null,
  icon_name text not null default 'link',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 8. Contact Messages (Public insert, Admin read/update/delete)
-- ------------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  sender_email text not null,
  subject text not null default '',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- Row Level Security (RLS)
-- ==============================================================================
alter table public.portfolio_profile enable row level security;
alter table public.education enable row level security;
alter table public.skills enable row level security;
alter table public.projects enable row level security;
alter table public.certificates enable row level security;
alter table public.achievements enable row level security;
alter table public.social_links enable row level security;
alter table public.contact_messages enable row level security;

-- Public Read Policies (portfolio content)
drop policy if exists "Public can read profile" on public.portfolio_profile;
create policy "Public can read profile" on public.portfolio_profile
  for select using (true);

drop policy if exists "Public can read education" on public.education;
create policy "Public can read education" on public.education
  for select using (true);

drop policy if exists "Public can read skills" on public.skills;
create policy "Public can read skills" on public.skills
  for select using (true);

drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects" on public.projects
  for select using (true);

drop policy if exists "Public can read certificates" on public.certificates;
create policy "Public can read certificates" on public.certificates
  for select using (true);

drop policy if exists "Public can read achievements" on public.achievements;
create policy "Public can read achievements" on public.achievements
  for select using (true);

drop policy if exists "Public can read social links" on public.social_links;
create policy "Public can read social links" on public.social_links
  for select using (true);

-- Admin Write Policies
drop policy if exists "Admin can manage profile" on public.portfolio_profile;
create policy "Admin can manage profile" on public.portfolio_profile
  for all to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "Admin can manage education" on public.education;
create policy "Admin can manage education" on public.education
  for all to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "Admin can manage skills" on public.skills;
create policy "Admin can manage skills" on public.skills
  for all to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "Admin can manage projects" on public.projects;
create policy "Admin can manage projects" on public.projects
  for all to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "Admin can manage certificates" on public.certificates;
create policy "Admin can manage certificates" on public.certificates
  for all to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "Admin can manage achievements" on public.achievements;
create policy "Admin can manage achievements" on public.achievements
  for all to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "Admin can manage social links" on public.social_links;
create policy "Admin can manage social links" on public.social_links
  for all to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- Contact messages: visitors can submit, only authenticated admin can read/manage
drop policy if exists "Visitors can submit contact messages" on public.contact_messages;
create policy "Visitors can submit contact messages" on public.contact_messages
  for insert to anon, authenticated
  with check (true);

drop policy if exists "Admin can manage contact messages" on public.contact_messages;
create policy "Admin can manage contact messages" on public.contact_messages
  for all to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- ==============================================================================
-- Storage Bucket & Policies (`portfolio-assets`)
-- Stores: avatars/, resumes/, projects/, certificates/
-- ==============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-assets',
  'portfolio-assets',
  true,
  10485760, -- 10 MB max per file
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view portfolio assets" on storage.objects;
create policy "Public can view portfolio assets" on storage.objects
  for select using (bucket_id = 'portfolio-assets');

drop policy if exists "Admin can upload portfolio assets" on storage.objects;
create policy "Admin can upload portfolio assets" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());

drop policy if exists "Admin can update portfolio assets" on storage.objects;
create policy "Admin can update portfolio assets" on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());

drop policy if exists "Admin can delete portfolio assets" on storage.objects;
create policy "Admin can delete portfolio assets" on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());

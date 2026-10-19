-- Signal Connect Africa Submissions Schema
-- Run this in your Supabase Project SQL Editor to create the tables and security policies.

-- 1. Connect Form Submissions
create table if not exists public.connect_submissions (
  id text primary key,
  created_at timestamptz default now() not null,
  full_name text not null,
  email text not null,
  industry text not null,
  country text not null,
  phone text not null,
  action_type text not null,
  details jsonb default '{}'::jsonb not null
);

-- 2. Suggestion Box Submissions
create table if not exists public.suggestion_submissions (
  id text primary key,
  created_at timestamptz default now() not null,
  suggestion text not null
);

-- 3. Contact Page Submissions
create table if not exists public.contact_submissions (
  id text primary key,
  created_at timestamptz default now() not null,
  name text not null,
  email text not null,
  message text not null
);

-- Enable Row Level Security (RLS)
alter table public.connect_submissions enable row level security;
alter table public.suggestion_submissions enable row level security;
alter table public.contact_submissions enable row level security;

-- Public insert policies (visitors can submit forms)
create policy "Allow public insert on connect_submissions"
  on public.connect_submissions for insert
  to anon, authenticated
  with check (true);

create policy "Allow public insert on suggestion_submissions"
  on public.suggestion_submissions for insert
  to anon, authenticated
  with check (true);

create policy "Allow public insert on contact_submissions"
  on public.contact_submissions for insert
  to anon, authenticated
  with check (true);

-- Admin read policies (only service role or authenticated staff can select)
create policy "Allow service_role read on connect_submissions"
  on public.connect_submissions for select
  to service_role
  using (true);

create policy "Allow service_role read on suggestion_submissions"
  on public.suggestion_submissions for select
  to service_role
  using (true);

create policy "Allow service_role read on contact_submissions"
  on public.contact_submissions for select
  to service_role
  using (true);

-- Run this in the Supabase SQL Editor (Project → SQL Editor → New query)
-- after creating your Supabase project.

create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  job_code text unique not null,
  customer_name text not null,
  customer_phone text not null,
  vehicle_year text,
  vehicle_make text,
  vehicle_model text,
  problem_description text not null,
  photo_url text,
  ai_summary text,
  stage text not null default 'submitted'
    check (stage in ('submitted', 'review', 'quoted', 'progress', 'done')),
  quote_amount text,
  mechanic_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists jobs_job_code_idx on jobs (job_code);

-- Keep updated_at current on every change
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists jobs_set_updated_at on jobs;
create trigger jobs_set_updated_at
  before update on jobs
  for each row execute function set_updated_at();

-- Row Level Security: allow anyone with the anon key to create and read jobs.
-- This matches the "no login" phone-only flow. If you later add real customer
-- accounts, tighten these policies to scope by user/phone.
alter table jobs enable row level security;

drop policy if exists "Anyone can insert a job" on jobs;
create policy "Anyone can insert a job"
  on jobs for insert
  with check (true);

drop policy if exists "Anyone can read jobs" on jobs;
create policy "Anyone can read jobs"
  on jobs for select
  using (true);

drop policy if exists "Anyone can update jobs" on jobs;
create policy "Anyone can update jobs"
  on jobs for update
  using (true);

-- Storage bucket for photo uploads.
-- Create it via the Supabase dashboard: Storage → New bucket → name it
-- "job-photos" → toggle "Public bucket" ON (simplest for this prototype).
-- Or run this instead, if your project allows storage SQL:
insert into storage.buckets (id, name, public)
values ('job-photos', 'job-photos', true)
on conflict (id) do nothing;

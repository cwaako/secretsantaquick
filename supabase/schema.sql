-- Run once in Supabase: SQL Editor > New query > paste > Run

create table if not exists public.responses (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 60),
  name_key    text not null unique,          -- lower-case name: one answer per person
  choice      text not null check (choice in ('in', 'out')),
  wish        text check (char_length(wish) <= 200),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.roster (
  id     int primary key default 1 check (id = 1),
  names  text not null default ''
);

-- Lock both tables: with no policies, only the site's server can read or write them.
alter table public.responses enable row level security;
alter table public.roster    enable row level security;

-- Let the site's server (service role) use the tables.
-- Newer Supabase projects don't grant this automatically.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.responses, public.roster to service_role;

begin;

create extension if not exists pgcrypto;

create table public.runners (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 slug text not null unique,
 joined_at date not null default current_date,
 public_profile boolean not null default false
);

create table public.run_events (
 id uuid primary key default gen_random_uuid(),
 slug text not null unique,
 title text not null,
 description text not null default '',
 event_date date not null,
 start_time time not null,
 meeting_location text not null,
 distance_meters integer not null check (distance_meters > 0),
 accessibility_information text not null default '',
 registration_status text not null default 'Closed' check (registration_status in ('Open','Closed')),
 published boolean not null default false,
 fee_npr numeric(10,2) check (fee_npr > 0),
 qr_image text,
 route_map_image text,
 bib_collection text,
 inclusions text[] not null default '{}'
);

create table public.run_results (
 id uuid primary key default gen_random_uuid(),
 runner_id uuid not null references public.runners(id) on delete cascade,
 event_id uuid not null references public.run_events(id) on delete cascade,
 distance_meters numeric(10,2) not null check (distance_meters > 0),
 finish_time_seconds integer not null check (finish_time_seconds > 0),
 result_date date not null,
 publication_status text not null default 'draft' check (publication_status in ('draft','published'))
);

create table public.registrations (
 id uuid primary key default gen_random_uuid(),
 event_id uuid not null references public.run_events(id),
 full_name text not null check (char_length(full_name) between 1 and 120),
 phone text not null check (char_length(phone) between 1 and 30),
 running_experience text not null check (running_experience in ('Beginner','Recreational','Experienced')),
 injury_notes text check (char_length(injury_notes) <= 500),
 payment_reference text not null check (char_length(payment_reference) between 1 and 100),
 fee_npr numeric(10,2) not null check (fee_npr > 0),
 consent boolean not null check (consent),
 payment_status text not null default 'pending' check (payment_status in ('pending','verified','rejected')),
 created_at timestamptz not null default now(),
 unique(event_id,payment_reference)
);

create table public.membership_requests (
 id uuid primary key default gen_random_uuid(),
 full_name text not null,
 phone text not null,
 email text not null,
 alternate_phone text,
 age integer check (age between 1 and 120),
 address text,
 running_experience text,
 volunteering_role text,
 created_at timestamptz not null default now()
);

create index on public.run_results(event_id);
create index on public.run_results(runner_id);
create index on public.registrations(event_id);

alter table public.runners enable row level security;
alter table public.run_events enable row level security;
alter table public.run_results enable row level security;
alter table public.registrations enable row level security;
alter table public.membership_requests enable row level security;

revoke all on public.runners, public.run_events, public.run_results,
 public.registrations, public.membership_requests from anon, authenticated;
grant select on public.runners, public.run_events, public.run_results to anon, authenticated;
grant all on public.runners, public.run_events, public.run_results,
 public.registrations, public.membership_requests to service_role;

create policy public_runners on public.runners for select to anon, authenticated
 using (public_profile);
create policy public_events on public.run_events for select to anon, authenticated
 using (published);
create policy public_results on public.run_results for select to anon, authenticated
 using (publication_status = 'published'
 and exists (select 1 from public.runners r where r.id = runner_id and r.public_profile)
 and exists (select 1 from public.run_events e where e.id = event_id and e.published));

-- Contact, injury and payment data are accessible only to the server role.
-- Manage records in the Supabase dashboard until authenticated admin tools exist.
notify pgrst, 'reload schema';
commit;

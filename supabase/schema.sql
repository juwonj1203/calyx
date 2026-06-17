create extension if not exists pgcrypto;

create table if not exists ideas (
  id text primary key,
  user_id text not null,
  type text not null,
  sector text not null,
  hook text not null,
  market_size text not null,
  stage text default 'Concept Only',
  certificate_id text not null unique,
  hash text not null,
  timestamp timestamptz not null,
  quality_score integer not null check (quality_score >= 0 and quality_score <= 100),
  tier1_content jsonb not null default '{}'::jsonb,
  tier2_content jsonb not null default '{}'::jsonb
);

create table if not exists ndas (
  id uuid primary key default gen_random_uuid(),
  idea_id text not null references ideas(id) on delete cascade,
  investor_id text not null,
  investor_name text,
  investor_email text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  signed_at timestamptz not null default now(),
  approved_at timestamptz,
  unique (idea_id, investor_id)
);

create table if not exists access_requests (
  id uuid primary key default gen_random_uuid(),
  idea_id text not null references ideas(id) on delete cascade,
  investor_id text not null,
  investor_name text,
  investor_email text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  requested_at timestamptz not null default now(),
  approved_at timestamptz,
  unique (idea_id, investor_id)
);

create table if not exists mod_emails (
  id uuid primary key default gen_random_uuid(),
  email text not null unique
);

create table if not exists email_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  kind text not null check (kind in ('school', 'investor')),
  email text not null,
  code text not null,
  expires_at timestamptz not null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, kind)
);

create table if not exists site_visits (
  date date primary key,
  count integer not null default 0
);

create or replace function increment_site_visit(visit_date date)
returns void language plpgsql as $$
begin
  insert into site_visits (date, count) values (visit_date, 1)
  on conflict (date) do update set count = site_visits.count + 1;
end;
$$;

create index if not exists email_verifications_user_id_idx on email_verifications(user_id);
create index if not exists ideas_user_id_idx on ideas(user_id);
create index if not exists ndas_idea_id_idx on ndas(idea_id);
create index if not exists ndas_investor_id_idx on ndas(investor_id);
create index if not exists access_requests_idea_id_idx on access_requests(idea_id);
create index if not exists access_requests_investor_id_idx on access_requests(investor_id);

insert into mod_emails (email)
values ('juwonj1203@gmail.com')
on conflict (email) do nothing;

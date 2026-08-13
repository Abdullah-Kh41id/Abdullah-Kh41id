-- =====================================================================
-- PlumberQuote AI — Initial schema
-- Core tables: profiles, customers, quotes, follow_up_templates,
--              follow_ups, activities
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- profiles
-- Extends auth.users with the business info needed on quotes & emails.
-- One row is created automatically for every new auth.users row.
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  company_name text not null default 'My Plumbing Business',
  contact_name text,
  phone text,
  follow_ups_enabled boolean not null default true,
  quote_number_seq integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'One row per plumber/business, extends auth.users.';

-- ---------------------------------------------------------------------
-- customers
-- ---------------------------------------------------------------------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  customer_name text not null,
  phone text,
  email text,
  address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists customers_user_id_idx on public.customers (user_id);

-- ---------------------------------------------------------------------
-- quotes
-- ---------------------------------------------------------------------
create type public.quote_status as enum ('draft', 'sent', 'accepted', 'declined');

create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  customer_id uuid not null references public.customers (id) on delete cascade,
  quote_number text not null,
  job_description text not null,
  ai_summary text,
  labour_cost numeric(10, 2) not null default 0,
  material_cost numeric(10, 2) not null default 0,
  total_cost numeric(10, 2) generated always as (labour_cost + material_cost) stored,
  status public.quote_status not null default 'draft',
  follow_ups_enabled boolean not null default true,
  public_token uuid not null default gen_random_uuid(),
  sent_at timestamptz,
  accepted_at timestamptz,
  declined_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, quote_number),
  unique (public_token)
);

create index if not exists quotes_user_id_idx on public.quotes (user_id);
create index if not exists quotes_customer_id_idx on public.quotes (customer_id);
create index if not exists quotes_status_idx on public.quotes (status);
create index if not exists quotes_public_token_idx on public.quotes (public_token);

-- ---------------------------------------------------------------------
-- follow_up_templates
-- Editable per-user templates for the automated follow-up sequence.
-- day_offset = number of days after the quote was sent.
-- ---------------------------------------------------------------------
create table if not exists public.follow_up_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  day_offset integer not null,
  subject text not null default 'Following up on your quote',
  message text not null,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, day_offset)
);

create index if not exists follow_up_templates_user_id_idx on public.follow_up_templates (user_id);

-- ---------------------------------------------------------------------
-- follow_ups
-- One row per scheduled follow-up for a given quote.
-- ---------------------------------------------------------------------
create type public.follow_up_status as enum ('pending', 'sent', 'cancelled', 'failed');

create table if not exists public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes (id) on delete cascade,
  template_id uuid references public.follow_up_templates (id) on delete set null,
  day_offset integer not null,
  send_date date not null,
  status public.follow_up_status not null default 'pending',
  message text not null,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists follow_ups_quote_id_idx on public.follow_ups (quote_id);
create index if not exists follow_ups_send_date_idx on public.follow_ups (send_date);
create index if not exists follow_ups_status_idx on public.follow_ups (status);

-- ---------------------------------------------------------------------
-- activities
-- Lightweight audit trail per quote, powers the "Track Quote" timeline.
-- ---------------------------------------------------------------------
create type public.activity_type as enum (
  'quote_created',
  'quote_sent',
  'quote_viewed',
  'quote_accepted',
  'quote_declined',
  'follow_up_sent',
  'follow_up_failed',
  'note'
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  type public.activity_type not null default 'note',
  description text not null,
  created_at timestamptz not null default now()
);

create index if not exists activities_quote_id_idx on public.activities (quote_id);
create index if not exists activities_user_id_idx on public.activities (user_id);

-- =====================================================================
-- updated_at triggers
-- =====================================================================
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger set_updated_at before update on public.customers
  for each row execute function public.set_updated_at();

create trigger set_updated_at before update on public.quotes
  for each row execute function public.set_updated_at();

create trigger set_updated_at before update on public.follow_up_templates
  for each row execute function public.set_updated_at();

create trigger set_updated_at before update on public.follow_ups
  for each row execute function public.set_updated_at();

-- =====================================================================
-- New user -> profile + default follow-up templates
-- =====================================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, company_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'company_name', 'My Plumbing Business')
  );

  insert into public.follow_up_templates (user_id, day_offset, subject, message)
  values
    (new.id, 2, 'Just checking in on your quote', E'Hi {{customer_name}},\n\nJust checking whether you''d like to proceed with the {{job_description}} quote (#{{quote_number}}) we sent on {{sent_date}}.\n\nPlease let us know if you have any questions — happy to help.\n\nThanks,\n{{company_name}}'),
    (new.id, 5, 'Following up on your plumbing quote', E'Hi {{customer_name}},\n\nJust following up on quote #{{quote_number}} for {{job_description}}, totalling {{total_cost}}.\n\nWe''d love to get this booked in for you. Let us know if you''d like to go ahead or have any questions.\n\nThanks,\n{{company_name}}'),
    (new.id, 10, 'Final follow-up: your plumbing quote', E'Hi {{customer_name}},\n\nThis is a final follow-up regarding quote #{{quote_number}} for {{job_description}} ({{total_cost}}).\n\nIf you''d still like to proceed, just reply and we''ll get it scheduled. Otherwise, no problem at all.\n\nThanks,\n{{company_name}}');

  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================================
-- Quote numbering helper — atomic per-user sequence, e.g. Q-2026-0001
-- =====================================================================
create or replace function public.next_quote_number(p_user_id uuid)
returns text as $$
declare
  v_seq integer;
begin
  update public.profiles
  set quote_number_seq = quote_number_seq + 1
  where id = p_user_id
  returning quote_number_seq into v_seq;

  return 'Q-' || to_char(now(), 'YYYY') || '-' || lpad(v_seq::text, 4, '0');
end;
$$ language plpgsql security definer set search_path = public;

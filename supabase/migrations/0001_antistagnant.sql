-- ANTISTAGNANT — operating system for human excellence
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text not null default '',
  age_range text,
  location text,
  profession text,
  faith text,
  onboarding_completed_at timestamptz,
  current_expedition_id uuid,
  character_title text,
  character_summary text,
  strengths text[] not null default '{}',
  weaknesses text[] not null default '{}',
  priorities text[] not null default '{}',
  growth_map jsonb,
  recommended_brotherhood_slug text,
  momentum integer not null default 0,
  mind_score integer not null default 40,
  body_score integer not null default 40,
  spirit_score integer not null default 40,
  streak_days integer not null default 0,
  last_active_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  answers jsonb not null,
  character_profile jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.expeditions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  template_slug text not null,
  title text not null,
  description text not null,
  pillar text not null,
  status text not null default 'active',
  why text not null default '',
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.quests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  expedition_id uuid references public.expeditions (id) on delete cascade,
  title text not null,
  description text not null,
  kind text not null,
  pillar text not null,
  momentum_value integer not null,
  status text not null default 'pending',
  due_date date,
  completed_at timestamptz,
  proof text,
  is_challenge_of_day boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.momentum_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  quest_id uuid references public.quests (id) on delete set null,
  amount integer not null,
  reason text not null,
  pillar text,
  created_at timestamptz not null default now()
);

create table if not exists public.brotherhoods (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null,
  focus text not null,
  profession_tag text
);

create table if not exists public.brotherhood_members (
  brotherhood_id uuid not null references public.brotherhoods (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (brotherhood_id, user_id)
);

create table if not exists public.brotherhood_posts (
  id uuid primary key default gen_random_uuid(),
  brotherhood_id uuid not null references public.brotherhoods (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  author_name text not null,
  kind text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.mentor_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.council_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  challenge text not null,
  response jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists assessments_user_id_idx on public.assessments (user_id);
create index if not exists expeditions_user_id_idx on public.expeditions (user_id);
create index if not exists quests_user_id_idx on public.quests (user_id);
create index if not exists quests_expedition_id_idx on public.quests (expedition_id);
create index if not exists momentum_events_user_id_idx on public.momentum_events (user_id);
create index if not exists brotherhood_posts_brotherhood_id_idx on public.brotherhood_posts (brotherhood_id);
create index if not exists mentor_messages_user_id_idx on public.mentor_messages (user_id);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_updated_at on public.profiles;
create trigger set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.brotherhoods (slug, name, description, focus, profession_tag)
values
  ('founders', 'Founders', 'People building companies and offers in public. Less theory, more customers, more responsibility.', 'Shipping, selling, and carrying the weight of a promise.', 'Founder'),
  ('developers', 'Developers', 'Builders of software who refuse to confuse motion with craft. Depth over noise.', 'Skill, focus, and making things that work.', 'Developer'),
  ('sales-professionals', 'Sales Professionals', 'Those who live in the arena of conversations, objections, and useful asks.', 'Courage, listening, and clean persuasion.', 'Sales professional'),
  ('students', 'Students', 'Learners in a formal season who want their education to produce a serious adult, not a credential.', 'Study, character, and the first real responsibilities.', 'Student'),
  ('martial-artists', 'Martial Artists', 'People who train the body as a path — striking, grappling, discipline under pressure.', 'Humility, toughness, and daily practice.', 'Martial artist'),
  ('writers', 'Writers', 'Those who think on the page and intend their words to change how someone lives.', 'Honesty, attention, and finishing the work.', 'Writer'),
  ('builders', 'Builders', 'Makers of physical things — trades, workshops, sites, and tools. Work you can put your hand on.', 'Craft, reliability, and pride in the finished job.', 'Builder / trades'),
  ('seekers', 'Seekers', 'A brotherhood for those whose first work is the inner life — faith, meaning, and a rule they can obey.', 'Prayer, integrity, and service.', null)
on conflict (slug) do nothing;

alter table public.profiles enable row level security;
alter table public.assessments enable row level security;
alter table public.expeditions enable row level security;
alter table public.quests enable row level security;
alter table public.momentum_events enable row level security;
alter table public.brotherhoods enable row level security;
alter table public.brotherhood_members enable row level security;
alter table public.brotherhood_posts enable row level security;
alter table public.mentor_messages enable row level security;
alter table public.council_sessions enable row level security;

create policy "own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "own assessments" on public.assessments for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own expeditions" on public.expeditions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own quests" on public.quests for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own momentum" on public.momentum_events for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "read brotherhoods" on public.brotherhoods for select using (auth.uid() is not null);
create policy "own memberships" on public.brotherhood_members for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "read posts" on public.brotherhood_posts for select using (auth.uid() is not null);
create policy "write own posts" on public.brotherhood_posts for insert with check (auth.uid() = user_id);
create policy "own mentor" on public.mentor_messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own council" on public.council_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

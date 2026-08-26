-- ANTISTAGNANT — additive production persistence helpers
-- Apply after 0001_antistagnant.sql. Tables and base RLS already exist.
-- This migration keeps user data scoped by auth.uid() while allowing the
-- few aggregate reads the product needs (brotherhood counts).

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_current_expedition_id_fkey'
  ) then
    alter table public.profiles
      add constraint profiles_current_expedition_id_fkey
      foreign key (current_expedition_id) references public.expeditions (id)
      on delete set null;
  end if;
end $$;

create unique index if not exists quests_challenge_of_day_unique
  on public.quests (user_id, due_date)
  where is_challenge_of_day;

create unique index if not exists expeditions_one_active_per_climber
  on public.expeditions (user_id)
  where status = 'active';

create index if not exists brotherhood_members_user_id_idx
  on public.brotherhood_members (user_id);

create index if not exists council_sessions_user_id_idx
  on public.council_sessions (user_id);

-- Count members without exposing other climbers' user ids.
-- Invoker RLS on brotherhood_members is own-row only, so a plain select
-- would report 0 or 1. This definer function returns the true count.
create or replace function public.brotherhood_member_count(p_brotherhood_id uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer
  from public.brotherhood_members
  where brotherhood_id = p_brotherhood_id;
$$;

revoke all on function public.brotherhood_member_count(uuid) from public;
revoke all on function public.brotherhood_member_count(uuid) from anon;
grant execute on function public.brotherhood_member_count(uuid) to authenticated;

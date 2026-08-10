-- =====================================================================
-- PlumberQuote AI — Row Level Security
-- Every table is scoped to the owning user (auth.uid()). Public/anonymous
-- access to a single quote is handled separately via SECURITY DEFINER
-- RPC functions (see 0003_public_quote_access.sql) so raw table access
-- for anon stays fully locked down.
-- =====================================================================

alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.quotes enable row level security;
alter table public.follow_up_templates enable row level security;
alter table public.follow_ups enable row level security;
alter table public.activities enable row level security;

-- profiles --------------------------------------------------------------
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- customers ---------------------------------------------------------------
create policy "Users can manage their own customers"
  on public.customers for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- quotes ------------------------------------------------------------------
create policy "Users can manage their own quotes"
  on public.quotes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- follow_up_templates -------------------------------------------------------
create policy "Users can manage their own follow-up templates"
  on public.follow_up_templates for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- follow_ups ----------------------------------------------------------------
create policy "Users can view follow-ups for their own quotes"
  on public.follow_ups for select
  using (
    exists (
      select 1 from public.quotes
      where quotes.id = follow_ups.quote_id
        and quotes.user_id = auth.uid()
    )
  );

create policy "Users can manage follow-ups for their own quotes"
  on public.follow_ups for all
  using (
    exists (
      select 1 from public.quotes
      where quotes.id = follow_ups.quote_id
        and quotes.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.quotes
      where quotes.id = follow_ups.quote_id
        and quotes.user_id = auth.uid()
    )
  );

-- activities ------------------------------------------------------------------
create policy "Users can view their own activities"
  on public.activities for select
  using (auth.uid() = user_id);

create policy "Users can insert their own activities"
  on public.activities for insert
  with check (auth.uid() = user_id);

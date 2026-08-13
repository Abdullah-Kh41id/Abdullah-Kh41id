-- =====================================================================
-- PlumberQuote AI — Billing & subscriptions
-- Adds Stripe subscription tracking to profiles so the app can gate
-- access once a plumber's trial ends. Kept intentionally minimal:
-- Stripe remains the source of truth for invoices/payment methods; we
-- only cache the fields needed to make fast access-control decisions.
-- =====================================================================

create type public.subscription_plan as enum ('trial', 'solo', 'team', 'pro');
create type public.subscription_status as enum (
  'trialing',
  'active',
  'past_due',
  'canceled',
  'incomplete'
);

alter table public.profiles
  add column if not exists plan public.subscription_plan not null default 'trial',
  add column if not exists subscription_status public.subscription_status not null default 'trialing',
  add column if not exists stripe_customer_id text,
  add column if not exists stripe_subscription_id text,
  add column if not exists trial_ends_at timestamptz not null default (now() + interval '14 days'),
  add column if not exists current_period_end timestamptz;

create unique index if not exists profiles_stripe_customer_id_idx
  on public.profiles (stripe_customer_id)
  where stripe_customer_id is not null;

comment on column public.profiles.plan is 'Cached plan tier — Stripe is the source of truth, this is for fast RLS-safe access checks.';
comment on column public.profiles.trial_ends_at is '14-day free trial from sign-up, no card required.';

-- The existing "Users can update their own profile" RLS policy allows a
-- user to update any column on their own row. Row-level policies can't
-- express "except these columns", so we use column-level GRANTs (which
-- compose with RLS) to stop a signed-in user from setting their own plan
-- or Stripe IDs directly from the client SDK. Billing fields may only be
-- written by the service role (webhook / server-side code).
revoke update on public.profiles from authenticated;
grant update (company_name, contact_name, phone, follow_ups_enabled) on public.profiles to authenticated;

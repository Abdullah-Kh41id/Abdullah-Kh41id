-- =====================================================================
-- PlumberQuote AI — Public quote page access
-- Customers open a link like /q/<public_token> with no auth. These
-- SECURITY DEFINER functions are the ONLY way anon can read/write quote
-- data, so we keep table RLS locked to the owning user everywhere else.
-- =====================================================================

-- Fetch a single quote (+ customer + business) by its public token.
create or replace function public.get_quote_by_token(p_token uuid)
returns table (
  quote_id uuid,
  quote_number text,
  job_description text,
  ai_summary text,
  labour_cost numeric,
  material_cost numeric,
  total_cost numeric,
  status public.quote_status,
  sent_at timestamptz,
  accepted_at timestamptz,
  declined_at timestamptz,
  created_at timestamptz,
  customer_name text,
  customer_email text,
  customer_phone text,
  customer_address text,
  company_name text,
  company_phone text,
  company_email text
) as $$
  select
    q.id,
    q.quote_number,
    q.job_description,
    q.ai_summary,
    q.labour_cost,
    q.material_cost,
    q.total_cost,
    q.status,
    q.sent_at,
    q.accepted_at,
    q.declined_at,
    q.created_at,
    c.customer_name,
    c.email,
    c.phone,
    c.address,
    p.company_name,
    p.phone,
    p.email
  from public.quotes q
  join public.customers c on c.id = q.customer_id
  join public.profiles p on p.id = q.user_id
  where q.public_token = p_token
  limit 1;
$$ language sql security definer set search_path = public stable;

grant execute on function public.get_quote_by_token(uuid) to anon, authenticated;

-- Log a "viewed" activity the first time a customer opens the link.
create or replace function public.record_quote_view(p_token uuid)
returns void as $$
declare
  v_quote_id uuid;
  v_user_id uuid;
begin
  select id, user_id into v_quote_id, v_user_id
  from public.quotes
  where public_token = p_token;

  if v_quote_id is not null then
    insert into public.activities (quote_id, user_id, type, description)
    values (v_quote_id, v_user_id, 'quote_viewed', 'Customer opened the quote link');
  end if;
end;
$$ language plpgsql security definer set search_path = public;

grant execute on function public.record_quote_view(uuid) to anon, authenticated;

-- Customer accepts or declines. Only allowed while status = 'sent'.
create or replace function public.respond_to_quote(p_token uuid, p_response text)
returns public.quote_status as $$
declare
  v_quote_id uuid;
  v_user_id uuid;
  v_status public.quote_status;
  v_new_status public.quote_status;
begin
  if p_response not in ('accepted', 'declined') then
    raise exception 'Invalid response %', p_response;
  end if;

  select id, user_id, status into v_quote_id, v_user_id, v_status
  from public.quotes
  where public_token = p_token
  for update;

  if v_quote_id is null then
    raise exception 'Quote not found';
  end if;

  if v_status <> 'sent' then
    return v_status;
  end if;

  v_new_status := p_response::public.quote_status;

  update public.quotes
  set status = v_new_status,
      accepted_at = case when v_new_status = 'accepted' then now() else accepted_at end,
      declined_at = case when v_new_status = 'declined' then now() else declined_at end
  where id = v_quote_id;

  update public.follow_ups
  set status = 'cancelled'
  where quote_id = v_quote_id
    and status = 'pending';

  insert into public.activities (quote_id, user_id, type, description)
  values (
    v_quote_id,
    v_user_id,
    case when v_new_status = 'accepted' then 'quote_accepted' else 'quote_declined' end,
    case when v_new_status = 'accepted' then 'Customer accepted the quote' else 'Customer declined the quote' end
  );

  return v_new_status;
end;
$$ language plpgsql security definer set search_path = public;

grant execute on function public.respond_to_quote(uuid, text) to anon, authenticated;

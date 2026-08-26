-- =====================================================================
-- Fix activity_type enum mismatch on accept/decline (and quote view).
--
-- Postgres types a CASE of string literals as text. Inserting that into
-- activities.type (activity_type enum) fails with:
--   column "type" is of type activity_type but expression is of type text
-- PL/pgSQL also treats bare string literals as text, so the quote_viewed
-- insert needs the same explicit cast.
-- =====================================================================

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
    values (
      v_quote_id,
      v_user_id,
      'quote_viewed'::public.activity_type,
      'Customer opened the quote link'
    );
  end if;
end;
$$ language plpgsql security definer set search_path = public;

create or replace function public.respond_to_quote(p_token uuid, p_response text)
returns public.quote_status as $$
declare
  v_quote_id uuid;
  v_user_id uuid;
  v_status public.quote_status;
  v_new_status public.quote_status;
  v_activity_type public.activity_type;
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

  if v_status <> 'sent'::public.quote_status then
    return v_status;
  end if;

  v_new_status := p_response::public.quote_status;
  v_activity_type := case v_new_status
    when 'accepted'::public.quote_status then 'quote_accepted'::public.activity_type
    else 'quote_declined'::public.activity_type
  end;

  update public.quotes
  set status = v_new_status,
      accepted_at = case when v_new_status = 'accepted'::public.quote_status then now() else accepted_at end,
      declined_at = case when v_new_status = 'declined'::public.quote_status then now() else declined_at end
  where id = v_quote_id;

  update public.follow_ups
  set status = 'cancelled'::public.follow_up_status
  where quote_id = v_quote_id
    and status = 'pending'::public.follow_up_status;

  insert into public.activities (quote_id, user_id, type, description)
  values (
    v_quote_id,
    v_user_id,
    v_activity_type,
    case v_new_status
      when 'accepted'::public.quote_status then 'Customer accepted the quote'
      else 'Customer declined the quote'
    end
  );

  return v_new_status;
end;
$$ language plpgsql security definer set search_path = public;

-- Batch 2: cuentas. Se aplica después de schema.sql.
begin;

-- El registro guarda el perfil y, si el usuario aceptó en el formulario, la constancia de consentimiento.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare version text := new.raw_user_meta_data->>'consent_version';
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  if version is not null then
    insert into public.consents (client_id, kind, document_version)
    values (new.id, 'terms', version), (new.id, 'privacy_notice', version);
  end if;
  return new;
end $$;

-- El entrenador asigna planes mientras no haya pasarela de pagos.
create function admin_set_plan(client uuid, plan text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Solo el entrenador' using errcode = '42501'; end if;
  update public.subscriptions set status = 'cancelled', current_period_end = now()
    where client_id = client and status in ('active','past_due');
  if plan <> 'free' then
    insert into public.subscriptions (client_id, plan_code, status, current_period_end)
    values (client, plan, 'active', now() + interval '30 days');
  end if;
end $$;

create function admin_set_account_status(client uuid, new_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Solo el entrenador' using errcode = '42501'; end if;
  update public.profiles set account_status = new_status where id = client and role = 'cliente';
end $$;

revoke execute on function admin_set_plan(uuid, text), admin_set_account_status(uuid, text) from public, anon;
grant execute on function admin_set_plan(uuid, text), admin_set_account_status(uuid, text) to authenticated;

commit;

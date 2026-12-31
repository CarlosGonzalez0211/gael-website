-- Si el cliente paga por Stripe, el entrenador no cambia el plan a mano (Stripe seguiría cobrando).
begin;
create function block_manual_plan() returns trigger language plpgsql set search_path = '' as $$
begin
  if old.provider = 'stripe' and new.status = 'cancelled' and public.is_admin() then
    raise exception 'Este cliente paga por Stripe: cambia o cancela su plan desde Stripe';
  end if;
  return new;
end $$;
create trigger subscriptions_stripe_guard before update on subscriptions for each row execute function block_manual_plan();
commit;

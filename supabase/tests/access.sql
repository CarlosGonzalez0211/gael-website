-- Pruebas de reglas de acceso. Todo ocurre en una transacción que se descarta (rollback):
-- no deja usuarios ni datos en la base.
begin;

create temp table results (test text, passed boolean) on commit drop;
grant all on results to authenticated, anon;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@prueba.test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@prueba.test'),
  ('00000000-0000-0000-0000-00000000000c', 'coach@prueba.test');
insert into results select 'El registro crea el perfil', count(*) = 3 from profiles where email like '%@prueba.test';
update profiles set role = 'admin' where id = '00000000-0000-0000-0000-00000000000c';

insert into subscriptions (client_id, plan_code, status, current_period_end)
  values ('00000000-0000-0000-0000-00000000000a', 'plus', 'active', now() + interval '30 days');
insert into trainer_notes (client_id, body) values ('00000000-0000-0000-0000-00000000000a', 'nota privada');
insert into routines (id, client_id) values ('00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-00000000000a');
insert into routine_versions (id, routine_id, version, name)
  values ('00000000-0000-0000-0000-0000000000f2', '00000000-0000-0000-0000-0000000000f1', 1, 'Borrador');

-- Publicar sin cribado, y con cribado rojo, debe fallar.
do $$
declare
  publish text := 'update public.routine_versions set status = ''aprobada'', approved_by = ''00000000-0000-0000-0000-00000000000c'' where id = ''00000000-0000-0000-0000-0000000000f2''';
  sub uuid;
begin
  begin execute publish; insert into results values ('Sin cribado no se publica', false);
  exception when others then insert into results values ('Sin cribado no se publica', sqlerrm like '%cribado%'); end;

  insert into public.questionnaire_submissions (client_id, form_version, answers)
    values ('00000000-0000-0000-0000-00000000000a', 'test', '{}') returning id into sub;
  insert into public.safety_assessments (client_id, submission_id, light, rules_version)
    values ('00000000-0000-0000-0000-00000000000a', sub, 'rojo', 'test');
  begin execute publish; insert into results values ('Con semáforo rojo no se publica', false);
  exception when others then insert into results values ('Con semáforo rojo no se publica', sqlerrm like '%cribado%'); end;
end $$;

-- Cliente B: no ve nada de A.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);
insert into results select 'Un cliente solo ve su perfil', count(*) = 1 from profiles;
insert into results select 'No ve datos de otro cliente', (select count(*) from subscriptions) + (select count(*) from questionnaire_submissions) + (select count(*) from routines) = 0;
do $$ begin
  begin
    insert into public.questionnaire_submissions (client_id, form_version, answers) values ('00000000-0000-0000-0000-00000000000a', 'x', '{}');
    insert into results values ('No escribe a nombre de otro', false);
  exception when insufficient_privilege then insert into results values ('No escribe a nombre de otro', true); end;
  begin
    update public.profiles set role = 'admin' where id = auth.uid();
    insert into results values ('No puede hacerse administrador', false);
  exception when insufficient_privilege then insert into results values ('No puede hacerse administrador', true); end;
  begin
    insert into public.subscriptions (client_id, plan_code, status) values (auth.uid(), 'premium', 'active');
    insert into results values ('No puede darse un plan', false);
  exception when insufficient_privilege then insert into results values ('No puede darse un plan', true); end;
end $$;

-- Cliente A: ve lo suyo, pero no borradores ni notas privadas.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);
insert into results select 'No ve borradores de rutina', count(*) = 0 from routine_versions;
insert into results select 'No ve notas del entrenador', count(*) = 0 from trainer_notes;
insert into results select 'No ve el resultado interno del cribado', count(*) = 0 from safety_assessments;

-- El entrenador autoriza y publica.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}', true);
insert into results select 'El entrenador ve las notas', count(*) = 1 from trainer_notes where body = 'nota privada';
update safety_assessments set decision = 'autorizado' where client_id = '00000000-0000-0000-0000-00000000000a';
update routine_versions set status = 'aprobada', approved_by = auth.uid() where id = '00000000-0000-0000-0000-0000000000f2';

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);
insert into results select 'Ve su rutina ya aprobada', count(*) = 1 from routine_versions;

-- Visitante sin cuenta.
set local role anon;
select set_config('request.jwt.claims', '', true);
insert into results select 'El visitante ve los tres planes', count(*) = 3 from plans;
do $$ begin
  begin perform 1 from public.profiles; insert into results values ('El visitante no lee perfiles', false);
  exception when insufficient_privilege then insert into results values ('El visitante no lee perfiles', true); end;
end $$;

-- Cuentas: consentimiento, planes y suspensión (002_accounts.sql).
reset role;
insert into auth.users (id, email, raw_user_meta_data)
  values ('00000000-0000-0000-0000-00000000000d', 'd@prueba.test', '{"full_name":"D","consent_version":"test"}');
insert into results select 'El registro guarda el consentimiento', count(*) = 2 from consents where client_id = '00000000-0000-0000-0000-00000000000d';
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);
do $$ begin
  begin perform public.admin_set_plan(auth.uid(), 'premium'); insert into results values ('Un cliente no usa funciones del entrenador', false);
  exception when insufficient_privilege then insert into results values ('Un cliente no usa funciones del entrenador', true); end;
end $$;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}', true);
select admin_set_plan('00000000-0000-0000-0000-00000000000b', 'plus');
select admin_set_plan('00000000-0000-0000-0000-00000000000b', 'premium');
insert into results select 'El entrenador cambia el plan', count(*) = 1 and min(plan_code) = 'premium' from subscriptions where client_id = '00000000-0000-0000-0000-00000000000b' and status = 'active';
select admin_set_account_status('00000000-0000-0000-0000-00000000000b', 'suspendido');
insert into results select 'El entrenador suspende una cuenta', account_status = 'suspendido' from profiles where id = '00000000-0000-0000-0000-00000000000b';

reset role;
-- Lotes 3 a 11: borrador, aprobación, semáforo propio y sugerencias.
reset role;
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000e1', 'e@prueba.test');
insert into subscriptions (client_id, plan_code, status, current_period_end) values ('00000000-0000-0000-0000-0000000000e1', 'premium', 'active', now() + interval '30 days');
with q as (insert into questionnaire_submissions (client_id, form_version, answers) values ('00000000-0000-0000-0000-0000000000e1', 'test', '{}') returning id)
  insert into safety_assessments (client_id, submission_id, light, rules_version) select '00000000-0000-0000-0000-0000000000e1', id, 'verde', 'test' from q;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}', true);
select save_draft('00000000-0000-0000-0000-0000000000e1', '{"name":"Prueba","goal":"salud","level":"principiante","intensity":"RPE 7","setsPerMuscle":10,"progression":"doble","reviewDate":"2027-02-01T00:00:00Z","systemId":"x","systemName":"X","ranking":[],"sessions":[{"name":"Día 1","day":0,"muscles":["pecho"],"warmup":"5 min","exercises":[{"exerciseId":"flexiones","sets":3,"reps":"8-12","rir":2,"restSec":90}]}]}'::jsonb);
select approve_draft('00000000-0000-0000-0000-0000000000e1');
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}', true);
insert into results select 'Ve su rutina aprobada con ejercicios', (select count(*) from routine_exercises) = 1;
insert into results select 'Ve su semáforo', (select light from my_safety()) = 'verde';
insert into evaluations (client_id, plan_code, due_on, answers, submitted_at) values ('00000000-0000-0000-0000-0000000000e1', 'premium', current_date, '{"pain":true,"completedSessions":"todas"}', now());
insert into results select 'No ve las sugerencias privadas', (select count(*) from change_proposals) = 0;
do $$ begin
  begin perform public.save_draft(auth.uid(), '{}'); insert into results values ('Un cliente no crea rutinas', false);
  exception when insufficient_privilege then insert into results values ('Un cliente no crea rutinas', true); end;
end $$;
-- Cada escritura que hace la app, con las mismas columnas que src/state/db.ts y store.tsx.
do $$
declare me uuid := auth.uid(); d uuid; ex uuid; re uuid; t uuid; w uuid := gen_random_uuid();
begin
  select id into d from public.routine_days limit 1;
  select id, exercise_id into re, ex from public.routine_exercises limit 1;
  insert into questionnaire_submissions (client_id, form_version, answers) values (me, 'perfil', '{}');
  insert into workout_sessions (id, client_id, day_id, performed_on, completed, session_name, routine_version) values (w, me, d, current_date, false, 'Día 1', 1)
    on conflict (id) do update set completed = true;
  insert into set_logs (session_id, exercise_id, set_number, reps, weight_kg) values (w, ex, 1, 8, 20);
  insert into body_measurements (client_id, measured_on, weight_kg, extra) values (me, current_date, 70, '{}');
  insert into tickets (client_id, subject) values (me, 'Ayuda') returning id into t;
  insert into messages (client_id, sender_id, ticket_id, topic, body) values (me, me, t, 'technical_support', 'Hola');
  insert into calendar_events (client_id, activity, starts_at, duration_min, priority, repeats_weekly) values (me, 'Fútbol', now(), 60, 'recreativa', true);
  insert into substitution_requests (client_id, routine_exercise_id, requested_exercise_id) values (me, re, ex);
  update notifications set read_at = now() where user_id = me and read_at is null;
  insert into results values ('El cliente guarda todo lo que la app escribe', true);
exception when others then insert into results values ('El cliente guarda todo: ' || sqlerrm, false);
end $$;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}', true);
do $$
declare me uuid := auth.uid(); c uuid := '00000000-0000-0000-0000-0000000000e1';
begin
  insert into audit_log (client_id, entity, action) values (c, 'client', 'x');
  insert into notifications (user_id, kind, title) values (c, 'entrenador', 'x');
  insert into notifications (user_id, kind, title) values (c, 'sistema', 'x');
  insert into trainer_notes (client_id, body) values (c, 'x');
  insert into goal_stages (client_id, main_goal, stage_goal, starts_on) values (c, 'a', 'b', current_date);
  insert into monthly_reports (client_id, month, data, trainer_comment, published) values (c, date_trunc('month', now()), '{}', 'x', true)
    on conflict (client_id, month) do update set published = true;
  update routine_versions set review_date = current_date where status = 'aprobada';
  update change_proposals set status = 'rejected', decided_by = me, decided_at = now();
  update safety_assessments set decision = 'info', decision_notes = 'x', decided_by = me where client_id = c;
  update substitution_requests set status = 'approved' where client_id = c;
  update tickets set status = 'cerrado' where client_id = c;
  perform 1 from questionnaire_submissions order by submitted_at;
  perform 1 from evaluations order by submitted_at;
  perform 1 from workout_sessions order by performed_on;
  perform 1 from body_measurements order by measured_on;
  perform 1 from payments order by paid_at;
  perform 1 from calendar_events order by starts_at;
  perform 1 from monthly_reports order by month;
  perform 1 from notifications order by created_at;
  insert into results values ('El entrenador guarda todo lo que la app escribe', true);
exception when others then insert into results values ('El entrenador guarda todo: ' || sqlerrm, false);
end $$;
reset role;
update subscriptions set status = 'cancelled' where client_id = '00000000-0000-0000-0000-0000000000e1';
insert into subscriptions (client_id, plan_code, status, provider, provider_subscription_id, current_period_end)
  values ('00000000-0000-0000-0000-0000000000e1', 'plus', 'active', 'stripe', 'sub_prueba', now() + interval '30 days');
set local role authenticated;
do $$ begin
  begin perform public.admin_set_plan('00000000-0000-0000-0000-0000000000e1', 'premium'); insert into results values ('No se cambia a mano un plan de Stripe', false);
  exception when others then insert into results values ('No se cambia a mano un plan de Stripe', sqlerrm like '%Stripe%'); end;
end $$;
reset role;
insert into results select 'La evaluación genera sugerencia', count(*) >= 1 from change_proposals p join routines r on r.id = p.routine_id where r.client_id = '00000000-0000-0000-0000-0000000000e1';
select test, coalesce(passed, false) as passed from results;
rollback;

-- Lotes 3 a 11: lo que la app necesita para guardar todo en la base.
begin;

alter table routine_days add column muscles text[] not null default '{}';
alter table routine_exercises add column reps_label text;
alter table workout_sessions add column session_name text not null default '', add column routine_version int;

create policy own_insert on evaluations for insert to authenticated with check (client_id = auth.uid() and has_paid_plan());

revoke update on notifications from authenticated;
grant update (read_at) on notifications to authenticated;
create policy own_mark_read on notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- El cliente ve su semáforo y lo que falta, nunca los motivos internos.
create function my_safety() returns table (light text, decision text, decision_notes text, restricted jsonb, needs_info jsonb)
language sql stable security definer set search_path = '' as $$
  select s.light, s.decision, case when s.decision = 'info' then s.decision_notes end,
         coalesce(s.reasons->'restrictedJoints', '[]'), coalesce(s.reasons->'needsInfo', '[]')
  from public.safety_assessments s where s.client_id = auth.uid() order by s.created_at desc limit 1
$$;

-- Guarda (reemplaza) el borrador de rutina de un cliente. Solo entrenador o servidor.
create function save_draft(client uuid, r jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare rid uuid; vid uuid; did uuid; n int; s jsonb; e jsonb; i int := 0; j int;
begin
  if not (public.is_admin() or coalesce(auth.role(), '') = 'service_role') then
    raise exception 'Solo el entrenador' using errcode = '42501';
  end if;
  select id into rid from public.routines where client_id = client limit 1;
  if rid is null then insert into public.routines (client_id) values (client) returning id into rid; end if;
  delete from public.routine_versions where routine_id = rid and status = 'borrador';
  select coalesce(max(version), 0) + 1 into n from public.routine_versions where routine_id = rid;
  insert into public.routine_versions (routine_id, version, name, objective, split_system, level, intensity, sets_per_muscle, progression, review_date)
  values (rid, n, r->>'name', r->>'goal', r->>'systemName', r->>'level', r->>'intensity', (r->>'setsPerMuscle')::numeric::int, r->>'progression', left(r->>'reviewDate', 10)::date)
  returning id into vid;
  insert into public.generation_runs (version_id, model, input_snapshot, system_scores)
  values (vid, 'motor-local', jsonb_build_object('systemId', r->>'systemId', 'substitutions', coalesce(r->'substitutions', '[]')), coalesce(r->'ranking', '[]'));
  for s in select * from jsonb_array_elements(r->'sessions') loop
    i := i + 1; j := 0;
    insert into public.routine_days (version_id, weekday, position, title, warmup, cardio, muscles)
    values (vid, (s->>'day')::int, i, s->>'name', s->>'warmup', s->>'cardio', array(select jsonb_array_elements_text(coalesce(s->'muscles', '[]'))))
    returning id into did;
    for e in select * from jsonb_array_elements(s->'exercises') loop
      j := j + 1;
      insert into public.routine_exercises (day_id, exercise_id, position, sets, reps_min, reps_max, reps_label, rest_seconds, rir, notes)
      select did, x.id, j, (e->>'sets')::numeric::int,
             coalesce(substring(e->>'reps' from '\d+')::int, 0), coalesce(substring(e->>'reps' from '(\d+)\D*$')::int, 0),
             e->>'reps', (e->>'restSec')::numeric::int, (e->>'rir')::numeric::int, e->>'note'
      from public.exercises x where x.slug = e->>'exerciseId';
      if not found then raise exception 'Ejercicio desconocido: %', e->>'exerciseId'; end if;
    end loop;
  end loop;
  return vid;
end $$;

create function approve_draft(client uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare rid uuid; vid uuid;
begin
  if not public.is_admin() then raise exception 'Solo el entrenador' using errcode = '42501'; end if;
  select v.id, v.routine_id into vid, rid from public.routine_versions v join public.routines r on r.id = v.routine_id
    where r.client_id = client and v.status = 'borrador';
  if vid is null then raise exception 'No hay borrador que aprobar'; end if;
  update public.routine_versions set status = 'archivada' where routine_id = rid and status = 'aprobada';
  update public.routine_versions set status = 'aprobada', approved_by = auth.uid(), approved_at = now() where id = vid;
end $$;

-- Una evaluación puede dejar sugerencias privadas para el entrenador.
create function suggest_from_evaluation() returns trigger
language plpgsql security definer set search_path = '' as $$
declare rid uuid; a jsonb := new.answers; reasons text[] := '{}'; t text;
begin
  select id into rid from public.routines where client_id = new.client_id limit 1;
  if rid is null or a is null then return new; end if;
  if a->>'pain' = 'true' then reasons := reasons || format('Reporta molestias o dolor (%s). Conviene revisar ejercicios y posible semáforo.', coalesce(nullif(a->>'painDetail', ''), 'sin detalle')); end if;
  if a->>'completedSessions' <> 'todas' and a->>'improved' = 'false' then reasons := reasons || 'Baja adherencia y sin mejoras percibidas: considerar adelantar la revisión y ajustar volumen.'::text; end if;
  if a->>'availabilityChanged' = 'true' or a->>'goalChange' = 'true' then reasons := reasons || 'Cambió su disponibilidad u objetivo: se recomienda generar una nueva rutina.'::text; end if;
  if coalesce(a->>'difficulties', '') <> '' then reasons := reasons || format('Dificultades reportadas: "%s". Evaluar sustituciones.', a->>'difficulties'); end if;
  foreach t in array reasons loop
    insert into public.change_proposals (routine_id, source, reason, data_used) values (rid, 'ai', t, a);
  end loop;
  return new;
end $$;
create trigger evaluations_suggest after insert on evaluations for each row execute function suggest_from_evaluation();

revoke execute on function my_safety(), save_draft(uuid, jsonb), approve_draft(uuid) from public, anon;
grant execute on function my_safety(), approve_draft(uuid) to authenticated;
grant execute on function save_draft(uuid, jsonb) to authenticated, service_role;

commit;

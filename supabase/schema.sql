-- Estructura de la base de datos de la plataforma de entrenamiento (Supabase / Postgres).
-- Los valores guardados coinciden con los del prototipo (src/types.ts y src/data/questionnaire.ts).
-- Fuente: los cuatro documentos (planes, motor operativo, estructura del sitio y comentarios).

begin;

-- ## Cuentas
-- Una fila por persona que puede iniciar sesión. El id es el del usuario en Supabase Auth.
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'cliente' check (role in ('cliente','admin')),
  full_name text not null default '',
  email text not null,
  phone text,
  birth_date date,
  sex text check (sex in ('Hombre','Mujer','Otro')),
  account_status text not null default 'activo' check (account_status in ('activo','suspendido')),
  notification_prefs jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- Constancia de que la persona aceptó el aviso de privacidad y el uso de sus datos de salud.
create table consents (
  id bigint generated always as identity primary key,
  client_id uuid not null references profiles(id) on delete cascade,
  kind text not null check (kind in ('privacy_notice','health_data','terms')),
  document_version text not null,
  accepted_at timestamptz not null default now()
);

-- ## Planes y pagos
-- Free, Plus y Premium, con precio y frecuencia de evaluación.
create table plans (
  code text primary key check (code in ('free','plus','premium')),
  name text not null,
  price_mxn numeric(10,2) not null,
  evaluation_interval_days int
);

-- Una fila cada vez que un cliente contrata un plan. Las anteriores quedan como historial.
create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  plan_code text not null references plans(code),
  status text not null check (status in ('active','past_due','cancelled','expired')),
  started_at timestamptz not null default now(),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  provider text,
  provider_subscription_id text unique
);

-- Historial de pagos. Los datos de la tarjeta se quedan con el proveedor de pagos.
create table payments (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references subscriptions(id) on delete cascade,
  amount_mxn numeric(10,2) not null,
  status text not null check (status in ('pagado','fallido','reembolsado','pendiente')),
  provider_payment_id text unique,
  receipt_url text,
  paid_at timestamptz not null default now()
);

-- ## Cuestionario y seguridad
-- Cada cuestionario enviado, tal como se respondió (nutrición, suplementos, antecedentes, etc.).
create table questionnaire_submissions (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  form_version text not null,
  answers jsonb not null,
  submitted_at timestamptz not null default now()
);

-- Respuestas vigentes que modifican directamente el entrenamiento.
create table training_profiles (
  client_id uuid primary key references profiles(id) on delete cascade,
  goal text not null check (goal in ('hipertrofia','grasa','recomposicion','fuerza','salud')),
  target_event text,
  target_date date,
  days_per_week int not null check (days_per_week between 1 and 7),
  session_duration text not null check (session_duration in ('<45','45-60','60-90','90-120','>120')),
  preferred_time text check (preferred_time in ('manana','tarde','noche','flexible')),
  location text not null check (location in ('gimnasio','casa-sin','casa-equipo')),
  space_limits text[] not null default '{}',
  level text check (level in ('principiante','intermedio','avanzado','nose')),
  disliked_exercises text,
  daily_activity text,
  daily_steps text,
  sleep_hours text,
  sleep_quality int check (sleep_quality between 1 and 5),
  stress_level int check (stress_level between 1 and 5),
  updated_at timestamptz not null default now()
);

-- Catálogo del equipo que puede tener una persona.
create table equipment (
  id int generated always as identity primary key,
  name text not null unique,
  category text not null
);

-- El equipo que cada cliente tiene en casa y cuánto pesa.
create table client_equipment (
  client_id uuid not null references profiles(id) on delete cascade,
  equipment_id int not null references equipment(id),
  max_load_kg numeric(6,2),
  adjustable boolean,
  details text,
  primary key (client_id, equipment_id)
);

-- Dolor y lesiones, una fila por zona del cuerpo.
create table client_injuries (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  body_area text not null,
  side text check (side in ('izquierdo','derecho','ambos')),
  diagnosis text,
  since text,
  intensity int check (intensity between 0 and 10),
  worsens_with text,
  pain_free_with text,
  active boolean not null default true
);

-- Condiciones médicas y si un profesional las tiene controladas.
create table client_conditions (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  condition text not null,
  controlled text not null check (controlled in ('si','no','nose')),
  details text,
  active boolean not null default true
);

-- Medicamentos habituales, que pueden alterar el pulso o la percepción del esfuerzo.
create table client_medications (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  dose text,
  frequency text,
  reason text,
  active boolean not null default true
);

-- Otros deportes y partidos que el entrenamiento debe tomar en cuenta.
create table client_activities (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  activity text not null,
  weekdays int[] not null default '{}',
  start_time time,
  duration_min int,
  kind text check (kind in ('entrenamiento','competencia','ambos')),
  priority text check (priority in ('recreativa','importante','alta'))
);

-- Resultado del cribado de seguridad (verde, naranja o rojo) y la decisión del entrenador.
create table safety_assessments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  submission_id uuid not null references questionnaire_submissions(id) on delete cascade,
  light text not null check (light in ('verde','naranja','rojo')),
  reasons jsonb not null default '[]',
  rules_version text not null,
  decision text check (decision in ('autorizado','info','restringido','pausado')),
  decision_notes text,
  decided_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

-- ## Biblioteca de ejercicios
-- Una fila por ejercicio, con su técnica y errores frecuentes.
create table exercises (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text not null unique,
  technique text,
  common_mistakes text,
  movement_pattern text,
  difficulty text check (difficulty in ('principiante','intermedio','avanzado')),
  is_demo boolean not null default false,
  published boolean not null default false
);

-- Músculos principales y secundarios de cada ejercicio.
create table exercise_muscles (
  exercise_id uuid not null references exercises(id) on delete cascade,
  muscle text not null,
  is_primary boolean not null,
  primary key (exercise_id, muscle)
);

-- Equipo que requiere cada ejercicio.
create table exercise_equipment (
  exercise_id uuid not null references exercises(id) on delete cascade,
  equipment_id int not null references equipment(id),
  primary key (exercise_id, equipment_id)
);

-- Videos e imágenes. Los videos hechos con IA permanecen ocultos hasta revisarse.
create table exercise_media (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references exercises(id) on delete cascade,
  kind text not null check (kind in ('video','image')),
  storage_path text not null,
  ai_generated boolean not null default false,
  reviewed boolean not null default false
);

-- Qué ejercicio puede sustituir a cuál y por qué.
create table exercise_alternatives (
  exercise_id uuid not null references exercises(id) on delete cascade,
  alternative_id uuid not null references exercises(id) on delete cascade,
  compatibility_reason text,
  differences text,
  primary key (exercise_id, alternative_id)
);

-- ## Rutinas
-- El programa de un cliente. Su contenido vive en las versiones.
create table routines (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Cada versión de una rutina. El cliente solo ve la publicada y las anteriores.
create table routine_versions (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid not null references routines(id) on delete cascade,
  version int not null,
  previous_version_id uuid references routine_versions(id),
  status text not null default 'borrador' check (status in ('borrador','aprobada','archivada')),
  name text not null,
  objective text,
  split_system text,
  level text check (level in ('principiante','intermedio','avanzado')),
  intensity text,
  sets_per_muscle int,
  progression text,
  change_reason text,
  approved_by uuid references profiles(id),
  approved_at timestamptz,
  review_date date,
  created_at timestamptz not null default now(),
  unique (routine_id, version),
  check (status = 'borrador' or approved_by is not null)
);

-- Razonamiento privado de la IA para una versión: sistemas candidatos y su puntuación.
create table generation_runs (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references routine_versions(id) on delete cascade,
  model text not null,
  input_snapshot jsonb not null,
  system_scores jsonb,
  created_at timestamptz not null default now()
);

-- Días de entrenamiento de una versión.
create table routine_days (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references routine_versions(id) on delete cascade,
  weekday int check (weekday between 0 and 6),
  position int not null,
  title text not null,
  estimated_minutes int,
  warmup text,
  cardio text
);

-- Ejercicios de un día: series, rango de repeticiones, rango de carga, descanso e indicaciones.
create table routine_exercises (
  id uuid primary key default gen_random_uuid(),
  day_id uuid not null references routine_days(id) on delete cascade,
  exercise_id uuid not null references exercises(id),
  position int not null,
  sets int not null,
  reps_min int not null,
  reps_max int not null,
  load_min_kg numeric(6,2),
  load_max_kg numeric(6,2),
  rest_seconds int,
  rir int,
  notes text
);

-- Cambios sugeridos (IA, entrenador o cliente) pendientes de decisión. Privado.
create table change_proposals (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid not null references routines(id) on delete cascade,
  source text not null check (source in ('ai','trainer','client')),
  reason text not null,
  data_used jsonb,
  proposed_version_id uuid references routine_versions(id),
  status text not null default 'pending' check (status in ('pending','approved','modified','rejected','needs_info')),
  decided_by uuid references profiles(id),
  decided_at timestamptz,
  created_at timestamptz not null default now()
);

-- Solicitud del cliente para cambiar un ejercicio. Se aplica solo si se aprueba.
create table substitution_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  routine_exercise_id uuid not null references routine_exercises(id) on delete cascade,
  requested_exercise_id uuid references exercises(id),
  comment text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

-- ## Registro de entrenamientos y progreso
-- Un entrenamiento que el cliente hizo (u omitió).
create table workout_sessions (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  day_id uuid references routine_days(id),
  performed_on date not null default current_date,
  completed boolean not null default false,
  comment text
);

-- Una serie: repeticiones y peso. De aquí salen todas las gráficas de progreso.
create table set_logs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references workout_sessions(id) on delete cascade,
  exercise_id uuid not null references exercises(id),
  set_number int not null,
  reps int not null check (reps >= 0),
  weight_kg numeric(6,2),
  unique (session_id, exercise_id, set_number)
);

-- Peso corporal y medidas, opcionales, a lo largo del tiempo.
create table body_measurements (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  measured_on date not null default current_date,
  weight_kg numeric(5,2),
  height_cm numeric(5,2),
  extra jsonb not null default '{}'
);

-- ## Seguimiento y herramientas Premium
-- Evaluaciones cada 28 días (Plus) o 14 días (Premium).
create table evaluations (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  plan_code text not null references plans(code),
  due_on date not null,
  answers jsonb,
  summary text,
  submitted_at timestamptz
);

-- Premium: objetivos divididos en etapas.
create table goal_stages (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  main_goal text not null,
  stage_goal text not null,
  indicators jsonb not null default '[]',
  starts_on date not null,
  next_review_on date,
  ended_on date
);

-- Premium: calendario deportivo, partidos y eventos especiales.
create table calendar_events (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  activity text not null,
  starts_at timestamptz not null,
  duration_min int,
  priority text check (priority in ('recreativa','importante','alta')),
  repeats_weekly boolean not null default false
);

-- Premium: informe mensual de evolución con registros reales.
create table monthly_reports (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  month date not null,
  data jsonb not null,
  trainer_comment text,
  published boolean not null default false,
  unique (client_id, month)
);

-- ## Mensajes y administración
-- Solicitudes de soporte, con su estado.
create table tickets (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  subject text not null,
  status text not null default 'abierto' check (status in ('abierto','cerrado')),
  created_at timestamptz not null default now()
);

-- Mensajes y soporte entre cliente y entrenador dentro de la plataforma.
create table messages (
  ticket_id uuid references tickets(id) on delete cascade,
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  sender_id uuid not null references profiles(id),
  topic text not null default 'training' check (topic in ('training','technical_support','billing')),
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- Avisos en el panel del cliente o del entrenador.
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  kind text not null,
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- Notas privadas del entrenador. El cliente nunca puede leerlas.
create table trainer_notes (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

-- Quién cambió qué y cuándo.
create table audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references profiles(id) on delete set null,
  client_id uuid references profiles(id) on delete cascade,
  action text not null,
  entity text not null,
  entity_id text,
  changes jsonb,
  created_at timestamptz not null default now()
);

-- ## Contenido educativo
-- Fichas de suplementos, lesiones, nutrición, recuperación y consejos de entrenamiento.
create table articles (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('supplement','injury','nutrition','recovery','training_tip')),
  title text not null,
  sections jsonb not null default '{}',
  sources text[] not null default '{}',
  is_free boolean not null default false,
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Funciones y disparadores
-- ---------------------------------------------------------------------------
create function is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

create function has_paid_plan(wanted text[] default array['plus','premium']) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.subscriptions s join public.profiles p on p.id = s.client_id
    where s.client_id = auth.uid() and p.account_status = 'activo'
      and s.plan_code = any(wanted) and s.status in ('active','cancelled')
      and s.current_period_end > now())
$$;

create function handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- No se puede publicar una rutina sin un cribado de seguridad que lo permita.
create function check_safety_before_publish() returns trigger
language plpgsql security definer set search_path = '' as $$
declare a public.safety_assessments;
begin
  if new.status <> 'aprobada' then return new; end if;
  select s.* into a from public.safety_assessments s
    join public.routines r on r.client_id = s.client_id
    where r.id = new.routine_id order by s.created_at desc limit 1;
  if not found then
    raise exception 'Este cliente no tiene cribado de seguridad';
  end if;
  if a.decision in ('info','pausado')
     or (a.light = 'rojo' and coalesce(a.decision,'') not in ('autorizado','restringido')) then
    raise exception 'El cribado de seguridad no permite publicar';
  end if;
  return new;
end $$;
create trigger routine_versions_safety before insert or update of status on routine_versions
  for each row execute function check_safety_before_publish();

create unique index one_published_version on routine_versions (routine_id) where status = 'aprobada';
create unique index one_live_subscription on subscriptions (client_id) where status in ('active','past_due');

-- ---------------------------------------------------------------------------
-- Reglas de acceso (seguridad por fila). La llave secreta se salta todas.
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Catálogo público y contenido gratuito.
grant select on plans, exercises, exercise_muscles, exercise_media, articles to anon;
create policy read_plans on plans for select using (true);
create policy read_equipment on equipment for select to authenticated using (true);
create policy read_exercises on exercises for select using (published and (is_demo or has_paid_plan()));
create policy read_muscles on exercise_muscles for select using (exists (select 1 from exercises e where e.id = exercise_id));
create policy read_ex_equipment on exercise_equipment for select to authenticated using (exists (select 1 from exercises e where e.id = exercise_id));
create policy read_media on exercise_media for select using ((reviewed or not ai_generated) and exists (select 1 from exercises e where e.id = exercise_id));
create policy read_alternatives on exercise_alternatives for select to authenticated using (has_paid_plan(array['premium']));
create policy read_articles on articles for select using (published and (is_free or has_paid_plan()));

-- El cliente lee sus propias filas.
create policy own_profile on profiles for select to authenticated using (id = auth.uid());
create policy own_profile_edit on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- El cliente solo puede editar estas columnas, nunca su rol ni el estado de su cuenta.
-- (También limita la edición directa del entrenador; rol y estado se cambian desde el servidor.)
revoke update on profiles from authenticated;
grant update (full_name, phone, birth_date, sex, notification_prefs) on profiles to authenticated;

do $$
declare t text;
begin
  foreach t in array array['consents','subscriptions','questionnaire_submissions','training_profiles',
    'client_equipment','client_injuries','client_conditions','client_medications','client_activities',
    'routines','substitution_requests','workout_sessions','body_measurements','evaluations',
    'goal_stages','calendar_events','messages','tickets'] loop
    execute format('create policy own_read on public.%I for select to authenticated using (client_id = auth.uid())', t);
  end loop;
  -- El cliente puede crear y editar estas.
  foreach t in array array['training_profiles','client_equipment','client_injuries','client_conditions',
    'client_medications','client_activities','body_measurements'] loop
    execute format('create policy own_write on public.%I for all to authenticated using (client_id = auth.uid()) with check (client_id = auth.uid())', t);
  end loop;
end $$;

create policy own_insert on consents for insert to authenticated with check (client_id = auth.uid());
create policy own_insert on questionnaire_submissions for insert to authenticated with check (client_id = auth.uid());
create policy own_payments on payments for select to authenticated using (exists (select 1 from subscriptions s where s.id = subscription_id and s.client_id = auth.uid()));

-- El cliente solo ve versiones publicadas y anteriores.
create policy own_versions on routine_versions for select to authenticated using (
  status in ('aprobada','archivada') and exists (select 1 from routines r where r.id = routine_id and r.client_id = auth.uid()));
create policy own_days on routine_days for select to authenticated using (exists (select 1 from routine_versions v where v.id = version_id));
create policy own_day_exercises on routine_exercises for select to authenticated using (exists (select 1 from routine_days d where d.id = day_id));

create policy own_sessions on workout_sessions for all to authenticated
  using (client_id = auth.uid())
  with check (client_id = auth.uid() and has_paid_plan() and (day_id is null or exists (select 1 from routine_days d where d.id = day_id)));
create policy own_sets on set_logs for all to authenticated
  using (exists (select 1 from workout_sessions w where w.id = session_id and w.client_id = auth.uid()))
  with check (has_paid_plan() and exists (select 1 from workout_sessions w where w.id = session_id and w.client_id = auth.uid()));
create policy own_substitution on substitution_requests for insert to authenticated with check (
  client_id = auth.uid() and status = 'pending' and has_paid_plan()
  and exists (select 1 from routine_exercises x where x.id = routine_exercise_id));
create policy own_calendar on calendar_events for all to authenticated
  using (client_id = auth.uid() and has_paid_plan(array['premium']))
  with check (client_id = auth.uid() and has_paid_plan(array['premium']));
create policy own_answers on evaluations for update to authenticated
  using (client_id = auth.uid() and submitted_at is null) with check (client_id = auth.uid());
-- El cliente solo llena respuestas; los resúmenes los escribe el servidor.
revoke update on evaluations from authenticated;
grant update (answers, submitted_at) on evaluations to authenticated;
create policy own_reports on monthly_reports for select to authenticated using (client_id = auth.uid() and published);
create policy own_ticket on tickets for insert to authenticated with check (client_id = auth.uid() and status = 'abierto');
create policy own_message on messages for insert to authenticated with check (
  client_id = auth.uid() and sender_id = auth.uid() and read_at is null
  and (ticket_id is null or exists (select 1 from tickets t where t.id = ticket_id and t.client_id = auth.uid())));
create policy own_notifications on notifications for select to authenticated using (user_id = auth.uid());

-- Privadas del entrenador (solo admin_all): safety_assessments, generation_runs,
-- change_proposals, trainer_notes, audit_log.

insert into plans (code, name, price_mxn, evaluation_interval_days) values
  ('free','Acceso gratuito',0,null), ('plus','Plus',219,28), ('premium','Premium',259,14);

commit;

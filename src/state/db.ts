/** Lectura y escritura de los datos de cada cliente en Supabase. Las reglas de acceso viven en la base. */
import { supabase } from '../lib/supabase'
import type { Client, Evaluation, Measure, Routine, SessionLog } from '../types'
import type { Account } from './auth'

const db = () => supabase!
export async function ok<T = any>(q: PromiseLike<{ data: any; error: any }>): Promise<T> {
  const { data, error } = await q
  if (error) throw new Error(error.message)
  return data as T
}
const by = <T,>(rows: T[], key: (r: T) => string) => rows.reduce<Record<string, T[]>>((m, r) => { (m[key(r)] ??= []).push(r); return m }, {})

let exerciseIds: Record<string, string> = {} // slug → uuid

export async function loadClients(accounts: Account[], admin: boolean): Promise<Client[]> {
  const all = (table: string, select = '*', order = 'id') => ok<any[]>(db().from(table).select(select).order(order, { ascending: false }))
  const [subsQ, routines, versions, sessions, measures, evals, notices, payments, tickets, stages, events, reports, swaps, exercises] = await Promise.all([
    all('questionnaire_submissions', '*', 'submitted_at'),
    all('routines'),
    all('routine_versions', '*, routine_days(*, routine_exercises(*))', 'version'),
    all('workout_sessions', '*, set_logs(*)', 'performed_on'),
    all('body_measurements', '*', 'measured_on'),
    all('evaluations', '*', 'submitted_at'),
    all('notifications', '*', 'created_at'),
    all('payments', '*, subscriptions(client_id, plan_code)', 'paid_at'),
    all('tickets', '*, messages(*)', 'created_at'),
    all('goal_stages', '*', 'starts_on'),
    all('calendar_events', '*', 'starts_at'),
    all('monthly_reports', '*', 'month'),
    all('substitution_requests', '*', 'created_at'),
    ok<any[]>(db().from('exercises').select('id, slug')),
  ])
  const [safety, runs, notes, proposals, audit] = admin
    ? await Promise.all([all('safety_assessments', '*', 'created_at'), all('generation_runs'), all('trainer_notes', '*', 'created_at'), all('change_proposals', '*', 'created_at'), all('audit_log', '*', 'created_at')])
    : [await ok<any[]>(db().rpc('my_safety')), [], [], [], []]

  exerciseIds = Object.fromEntries(exercises.filter(e => e.slug).map(e => [e.slug, e.id]))
  const slug = Object.fromEntries(exercises.map(e => [e.id, e.slug as string]))
  const runOf = Object.fromEntries(runs.map(r => [r.version_id, r]))
  const clientOfRoutine = Object.fromEntries(routines.map(r => [r.id, r.client_id as string]))
  const dayById: Record<string, any> = {}
  const exerciseOfRoutine: Record<string, string> = {}

  const toRoutine = (v: any): Routine => {
    const run = runOf[v.id]
    const days = [...v.routine_days].sort((a: any, b: any) => a.position - b.position)
    return {
      id: v.id, name: v.name, goal: v.objective, level: v.level, intensity: v.intensity ?? '', setsPerMuscle: v.sets_per_muscle, progression: v.progression ?? '',
      systemId: run?.input_snapshot?.systemId ?? '', systemName: v.split_system ?? '', ranking: run?.system_scores ?? [], substitutions: run?.input_snapshot?.substitutions ?? [],
      status: v.status, version: v.version, createdAt: v.created_at, approvedAt: v.approved_at ?? undefined, reviewDate: v.review_date ?? v.created_at,
      sessions: days.map((d: any) => {
        dayById[d.id] = d
        return {
          name: d.title, day: d.weekday, muscles: d.muscles, warmup: d.warmup ?? '', cardio: d.cardio ?? undefined,
          exercises: [...d.routine_exercises].sort((a: any, b: any) => a.position - b.position).map((x: any) => {
            exerciseOfRoutine[x.id] = slug[x.exercise_id]
            return { exerciseId: slug[x.exercise_id], sets: x.sets, reps: x.reps_label ?? `${x.reps_min}-${x.reps_max}`, rir: x.rir ?? 0, restSec: x.rest_seconds ?? 0, note: x.notes ?? undefined }
          }).filter((x: any) => x.exerciseId),
        }
      }),
    }
  }
  const versionsBy = by(versions, v => clientOfRoutine[v.routine_id])
  const routinesBy = Object.fromEntries(Object.entries(versionsBy).map(([c, vs]) => [c, vs.map(toRoutine)]))

  const group = (rows: any[]) => by(rows, r => r.client_id)
  const g = {
    subs: group(subsQ), sessions: group(sessions), measures: group(measures), evals: group(evals), tickets: group(tickets), stages: group(stages),
    events: group(events), reports: group(reports), swaps: group(swaps), notes: group(notes), audit: group(audit),
    notices: by(notices, (n: any) => n.user_id), payments: by(payments, (p: any) => p.subscriptions?.client_id),
    proposals: by(proposals, (p: any) => clientOfRoutine[p.routine_id]),
  }

  return accounts.map(a => {
    const answers = g.subs[a.id]?.[0]?.answers
    // el entrenador recibe el historial completo; el cliente solo su semáforo (my_safety)
    const s = admin ? safety.find(x => x.client_id === a.id) : safety[0]
    const redDecision = s?.decision ?? (s?.light === 'rojo' ? 'pendiente' : undefined)
    const rs = routinesBy[a.id] ?? []
    return {
      ...a,
      status: a.status === 'nuevo' && answers ? 'activo' : a.status,
      answers,
      safety: s ? {
        semaforo: s.light, reasons: s.reasons?.reasons ?? [],
        restrictedJoints: s.reasons?.restrictedJoints ?? s.restricted ?? [], needsInfo: s.reasons?.needsInfo ?? s.needs_info ?? [],
      } : undefined,
      redDecision, infoRequest: redDecision === 'info' ? s?.decision_notes : undefined,
      draft: rs.find(r => r.status === 'borrador'),
      routine: rs.find(r => r.status === 'aprobada'),
      history: rs.filter(r => r.status === 'archivada'),
      logs: (g.sessions[a.id] ?? []).map((w: any): SessionLog => ({
        id: w.id, date: w.performed_on + 'T12:00:00', sessionName: w.session_name, routineVersion: w.routine_version, completed: w.completed,
        sets: Object.fromEntries(Object.entries(by(w.set_logs as any[], l => slug[l.exercise_id])).map(([k, ls]) => {
          const arr: SessionLog['sets'][string] = []
          for (const l of ls) arr[l.set_number - 1] = { reps: l.reps || undefined, weight: l.weight_kg ?? undefined }
          return [k, Array.from(arr, x => x ?? {})]
        })),
      })),
      measures: (g.measures[a.id] ?? []).map((m: any): Measure => ({ date: m.measured_on, weightKg: Number(m.weight_kg), ...m.extra })).reverse(),
      evaluations: (g.evals[a.id] ?? []).filter((e: any) => e.submitted_at).map((e: any): Evaluation => ({ ...e.answers, id: e.id, date: e.submitted_at })),
      notes: (g.notes[a.id] ?? []).map((n: any) => ({ id: n.id, date: n.created_at, text: n.body })),
      notices: (g.notices[a.id] ?? []).map((n: any) => ({ id: n.id, date: n.created_at, text: n.title, read: !!n.read_at, from: n.kind })),
      payments: (g.payments[a.id] ?? []).map((p: any) => ({ id: p.id, date: p.paid_at, amount: Number(p.amount_mxn), concept: `Suscripción ${p.subscriptions.plan_code}`, status: p.status })),
      tickets: (g.tickets[a.id] ?? []).map((t: any) => ({
        id: t.id, subject: t.subject, status: t.status, date: t.created_at,
        messages: [...t.messages].sort((x: any, y: any) => x.created_at.localeCompare(y.created_at)).map((m: any) => ({ from: m.sender_id === a.id ? 'cliente' as const : 'entrenador' as const, date: m.created_at, text: m.body })),
      })),
      suggestions: (g.proposals[a.id] ?? []).filter((p: any) => p.status === 'pending').map((p: any) => ({ id: p.id, date: p.created_at, reason: p.reason, dismissed: false })),
      activity: (g.audit[a.id] ?? []).map((x: any) => ({ date: x.created_at, text: x.action })),
      stages: (g.stages[a.id] ?? []).map((x: any) => ({ id: x.id, mainGoal: x.main_goal, stageGoal: x.stage_goal, startsOn: x.starts_on, nextReview: x.next_review_on ?? undefined, endedOn: x.ended_on ?? undefined })),
      events: (g.events[a.id] ?? []).map((x: any) => ({ id: x.id, activity: x.activity, startsAt: x.starts_at, durationMin: x.duration_min ?? undefined, priority: x.priority, weekly: x.repeats_weekly })).reverse(),
      reports: (g.reports[a.id] ?? []).map((x: any) => ({ id: x.id, month: x.month, data: x.data, comment: x.trainer_comment ?? '', published: x.published })),
      swaps: (g.swaps[a.id] ?? []).map((x: any) => ({ id: x.id, from: exerciseOfRoutine[x.routine_exercise_id], to: slug[x.requested_exercise_id], comment: x.comment ?? '', status: x.status, date: x.created_at })),
    } as Client
  })
}

export const audit = (client: string, action: string) => ok(db().from('audit_log').insert({ client_id: client, entity: 'client', action }))
/** Endpoints propios (carpeta server/), con la sesión actual. */
export async function api<T = any>(name: string, body: object): Promise<T> {
  const token = (await db().auth.getSession()).data.session?.access_token
  const res = await fetch(`/api/${name}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body) })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.error ?? 'sin conexión con el servidor')
  return data
}
export async function notice(client: string, text: string, from = 'entrenador') {
  await ok(db().from('notifications').insert({ user_id: client, kind: from, title: text }))
  void api('notify', { client }).catch(() => {}) // el aviso ya quedó en el panel aunque falle el correo
}
export const saveDraft = (client: string, r: Routine) => ok(db().rpc('save_draft', { client, r }))

export async function saveLog(client: string, l: SessionLog, routine?: Routine) {
  let dayId: string | null = null
  if (routine) {
    const days = await ok<any[]>(db().from('routine_days').select('id, title').eq('version_id', routine.id))
    dayId = days.find(d => d.title === l.sessionName)?.id ?? null
  }
  await ok(db().from('workout_sessions').upsert({ id: l.id, client_id: client, day_id: dayId, performed_on: l.date.slice(0, 10), completed: l.completed, session_name: l.sessionName, routine_version: l.routineVersion }))
  await ok(db().from('set_logs').delete().eq('session_id', l.id))
  const rows = Object.entries(l.sets).flatMap(([slug, sets]) => sets.map((s, i) => ({ session_id: l.id, exercise_id: exerciseIds[slug], set_number: i + 1, reps: s?.reps ?? 0, weight_kg: s?.weight ?? null })))
    .filter(r => r.exercise_id && (r.reps || r.weight_kg !== null))
  if (rows.length) await ok(db().from('set_logs').insert(rows))
}

export async function requestSwap(client: string, routineId: string, fromSlug: string, toSlug: string) {
  const days = await ok<any[]>(db().from('routine_days').select('routine_exercises(id, exercise_id)').eq('version_id', routineId))
  const target = days.flatMap(d => d.routine_exercises).find((x: any) => x.exercise_id === exerciseIds[fromSlug])
  if (!target) throw new Error('No encontramos el ejercicio en tu rutina')
  await ok(db().from('substitution_requests').insert({ client_id: client, routine_exercise_id: target.id, requested_exercise_id: exerciseIds[toSlug] }))
}

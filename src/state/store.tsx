import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Answers, CalendarEvent, Client, Evaluation, Measure, Plan, Routine, SessionLog, Session, ClientStatus } from '../types'
import { evaluateSafety } from '../engine/safety'
import { generateRoutine, getExercise, parseInstruction, type BuildOpts } from '../engine/generator'
import { supabase } from '../lib/supabase'
import { useAuth } from './auth'
import { audit, loadClients, notice, ok, requestSwap, saveDraft as persistDraft, saveLog } from './db'

/**
 * Estado global. Todo se lee y se guarda en Supabase (state/db.ts); las reglas de acceso viven en la base.
 * El semáforo y el primer borrador se calculan en el servidor (server/submit-questionnaire.ts).
 */
type Auth = ReturnType<typeof useAuth>

function useActions(auth: Auth, clients: Client[], setClients: React.Dispatch<React.SetStateAction<Client[]>>, reload: () => Promise<void>) {
  const timer = useRef<Record<string, number>>({})
  const db = () => supabase!
  const get = (id: string) => clients.find(c => c.id === id)
  /** Cambio inmediato en pantalla, antes de que responda la base. */
  const patch = (id: string, fn: (c: Client) => Client) => setClients(cs => cs.map(c => (c.id === id ? fn(c) : c)))
  /** Guarda, avisa si falla y vuelve a leer. */
  const run = (work: () => Promise<unknown>) => void (async () => {
    try { await work() } catch (e: any) { window.alert(`No se pudo guardar: ${e.message}`) }
    await reload()
  })()
  const cancelTimer = (id: string) => { window.clearTimeout(timer.current[id]); delete timer.current[id] }
  const draftFor = (id: string, r: Routine, message?: string) => run(async () => { await persistDraft(id, r); if (message) await audit(id, message) })

  return {
    patch,
    submitQuestionnaire: (id: string, a: Answers) => {
      patch(id, c => ({ ...c, answers: a, safety: evaluateSafety(a) }))
      run(async () => {
        const token = (await db().auth.getSession()).data.session?.access_token
        const res = await fetch('/api/submit-questionnaire', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ answers: a }) }).catch(() => null)
        if (!res?.ok) {
          try { localStorage.setItem(`gael-q-${id}`, JSON.stringify(a)) } catch { /* ignore */ }
          throw new Error((await res?.json().catch(() => null))?.error ?? 'sin conexión con el servidor. Tus respuestas quedaron en el cuestionario; vuelve a enviarlo.')
        }
      })
    },
    updateAnswers: (id: string, a: Answers) => {
      const answers = { ...(get(id)?.answers ?? {}), ...a }
      patch(id, c => ({ ...c, answers }))
      run(() => ok(db().from('questionnaire_submissions').insert({ client_id: id, form_version: 'perfil', answers })))
    },
    saveDraft: (id: string, r: Routine) => {
      patch(id, c => ({ ...c, draft: r }))
      cancelTimer(id)
      timer.current[id] = window.setTimeout(() => draftFor(id, r), 700)
    },
    approve: (id: string, r: Routine) => {
      cancelTimer(id)
      run(async () => {
        await persistDraft(id, r)
        await ok(db().rpc('approve_draft', { client: id }))
        await notice(id, `Tu entrenador aprobó tu rutina "${r.name}". Ya puedes empezar.`)
        await audit(id, `Rutina "${r.name}" aprobada y asignada`)
      })
    },
    regenerate: (id: string, opts: BuildOpts & { instruction?: string }) => {
      const c = get(id)
      if (!c?.answers || !c.safety) return
      cancelTimer(id)
      const extra = opts.instruction ? parseInstruction(opts.instruction) : {}
      const r = generateRoutine(c.answers, c.safety, { ...opts, ...extra, avoid: [...(opts.avoid ?? []), ...((extra as any).avoid ?? [])], setsDelta: (opts.setsDelta ?? 0) + ((extra as any).setsDelta ?? 0) })
      draftFor(id, r, `Nueva propuesta generada${opts.instruction ? `: "${opts.instruction}"` : ''}`)
    },
    requestNewRoutine: (id: string, suggestionId?: string) => {
      const c = get(id)
      if (!c?.answers || !c.safety) return
      const answers = c.answers, safety = c.safety
      run(async () => {
        await persistDraft(id, generateRoutine(answers, safety))
        if (suggestionId) await ok(db().from('change_proposals').update({ status: 'approved', decided_by: auth.userId, decided_at: new Date().toISOString() }).eq('id', suggestionId))
        await audit(id, 'Nueva rutina solicitada por el entrenador')
      })
    },
    dismissSuggestion: (_id: string, sid: string) => run(() => ok(db().from('change_proposals').update({ status: 'rejected', decided_by: auth.userId, decided_at: new Date().toISOString() }).eq('id', sid))),
    decideRed: (id: string, d: 'autorizado' | 'info' | 'restringido' | 'pausado', text?: string) => {
      const c = get(id)
      run(async () => {
        const [latest] = await ok<any[]>(db().from('safety_assessments').select('id').eq('client_id', id).order('created_at', { ascending: false }).limit(1))
        await ok(db().from('safety_assessments').update({ decision: d, decision_notes: text ?? null, decided_by: auth.userId }).eq('id', latest.id))
        if ((d === 'autorizado' || d === 'restringido') && c?.answers && c.safety) await persistDraft(id, generateRoutine(c.answers, { ...c.safety, semaforo: 'naranja' }))
        if (d === 'pausado') await ok(db().rpc('admin_set_account_status', { client: id, new_status: 'suspendido' }))
        await notice(id, d === 'info' ? `Tu entrenador necesita más información: ${text ?? ''}` : d === 'pausado' ? 'Por ahora no es apropiado iniciar un programa de entrenamiento. Tu entrenador te contactará.' : d === 'autorizado' ? 'Tu entrenador autorizó continuar. Estamos preparando tu programa.' : 'Tu entrenador preparará un programa restringido para ti.')
        await audit(id, `Decisión sobre semáforo rojo: ${d}`)
      })
    },
    addNote: (id: string, text: string) => run(async () => { await ok(db().from('trainer_notes').insert({ client_id: id, body: text })); await audit(id, 'Nota privada agregada') }),
    notify: (id: string, text: string, from: 'entrenador' | 'sistema' = 'entrenador') => run(async () => { await notice(id, text, from); await audit(id, `Aviso enviado: ${text}`) }),
    markRead: (id: string) => run(() => ok(db().from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', id).is('read_at', null))),
    setPlan: (id: string, plan: Plan) => run(async () => { await ok(db().rpc('admin_set_plan', { client: id, plan })); await audit(id, `Plan cambiado a ${plan}`); await reloadAccounts() }),
    setStatus: (id: string, s: ClientStatus) => run(async () => { await ok(db().rpc('admin_set_account_status', { client: id, new_status: s === 'suspendido' ? 'suspendido' : 'activo' })); await audit(id, `Estado cambiado a ${s}`); await reloadAccounts() }),
    setReviewDate: (id: string, iso: string) => {
      const r = get(id)?.routine
      if (r) run(async () => { await ok(db().from('routine_versions').update({ review_date: iso.slice(0, 10) }).eq('id', r.id)); await audit(id, 'Fecha de revisión actualizada') })
    },
    logSession: (id: string, l: SessionLog) => {
      patch(id, c => ({ ...c, logs: [l, ...c.logs.filter(x => x.id !== l.id)] }))
      run(() => saveLog(id, l, get(id)?.routine))
    },
    addMeasure: (id: string, { date, weightKg, ...extra }: Measure) => run(() => ok(db().from('body_measurements').insert({ client_id: id, measured_on: date.slice(0, 10), weight_kg: weightKg, extra }))),
    submitEvaluation: (id: string, e: Omit<Evaluation, 'id' | 'date'>) => run(() => ok(db().from('evaluations').insert({ client_id: id, plan_code: get(id)!.plan, due_on: new Date().toISOString().slice(0, 10), answers: e, submitted_at: new Date().toISOString() }))),
    newTicket: (id: string, subject: string, text: string) => run(async () => {
      const t = await ok<any>(db().from('tickets').insert({ client_id: id, subject }).select('id').single())
      await ok(db().from('messages').insert({ client_id: id, sender_id: auth.userId, ticket_id: t.id, topic: 'technical_support', body: text }))
    }),
    replyTicket: (id: string, ticketId: string, _from: 'cliente' | 'entrenador', text: string) => run(() => ok(db().from('messages').insert({ client_id: id, sender_id: auth.userId, ticket_id: ticketId, topic: 'technical_support', body: text }))),
    closeTicket: (_id: string, ticketId: string) => run(() => ok(db().from('tickets').update({ status: 'cerrado' }).eq('id', ticketId))),

    // Premium y extras
    addStage: (id: string, s: { mainGoal: string; stageGoal: string; nextReview: string }) => run(() => ok(db().from('goal_stages').insert({ client_id: id, main_goal: s.mainGoal, stage_goal: s.stageGoal, starts_on: new Date().toISOString().slice(0, 10), next_review_on: s.nextReview || null }))),
    endStage: (stageId: string) => run(() => ok(db().from('goal_stages').update({ ended_on: new Date().toISOString().slice(0, 10) }).eq('id', stageId))),
    addEvent: (id: string, e: Omit<CalendarEvent, 'id'>) => run(() => ok(db().from('calendar_events').insert({ client_id: id, activity: e.activity, starts_at: e.startsAt, duration_min: e.durationMin ?? null, priority: e.priority, repeats_weekly: e.weekly }))),
    removeEvent: (eventId: string) => run(() => ok(db().from('calendar_events').delete().eq('id', eventId))),
    publishReport: (id: string, month: string, data: object, comment: string) => run(async () => {
      await ok(db().from('monthly_reports').upsert({ client_id: id, month, data, trainer_comment: comment, published: true }, { onConflict: 'client_id,month' }))
      await notice(id, 'Tu informe mensual ya está disponible.')
    }),
    askSwap: (id: string, fromSlug: string, toSlug: string) => {
      const r = get(id)?.routine
      if (r) run(() => requestSwap(id, r.id, fromSlug, toSlug))
    },
    /** Aprobar un cambio deja un borrador: el entrenador lo revisa y lo aprueba como cualquier rutina. */
    decideSwap: (id: string, swapId: string, approve: boolean) => {
      const c = get(id)
      const swap = c?.swaps?.find(s => s.id === swapId)
      run(async () => {
        if (approve && swap && c?.routine) {
          const base = c.draft ?? c.routine
          await persistDraft(id, { ...base, sessions: base.sessions.map(s => ({ ...s, exercises: s.exercises.map(e => (e.exerciseId === swap.from ? { ...e, exerciseId: swap.to } : e)) })) })
        }
        await ok(db().from('substitution_requests').update({ status: approve ? 'approved' : 'rejected' }).eq('id', swapId))
        if (swap) await notice(id, approve ? `Aceptamos tu cambio a ${getExercise(swap.to)?.name}. Lo verás cuando se apruebe la nueva versión.` : 'Revisamos tu solicitud de cambio y por ahora mantenemos el ejercicio.')
      })
    },
  }
  async function reloadAccounts() { await auth.reload() }
}

type Ctx = ReturnType<typeof useActions> & {
  session: Session
  clients: Client[]
  me?: Client
  getClient: (id: string) => Client | undefined
  ready: boolean
  authError: string
  healthConsent: boolean
  logout: Auth['signOut']
  signIn: Auth['signIn']
  signUp: Auth['signUp']
  requestReset: Auth['requestReset']
  updatePassword: Auth['updatePassword']
  acceptHealthConsent: Auth['acceptHealthConsent']
  saveName: Auth['saveName']
}

const StoreCtx = createContext<Ctx>(null as any)
export const useStore = () => useContext(StoreCtx)

export function StoreProvider({ children }: { children: ReactNode }) {
  const auth = useAuth()
  const [clients, setClients] = useState<Client[]>([])
  const [loadedFor, setLoadedFor] = useState('')
  const [loadError, setLoadError] = useState('')
  const admin = auth.role === 'admin'

  const reload = useCallback(async () => {
    if (!auth.userId || !auth.role) { setClients([]); return }
    try { setClients(await loadClients(auth.accounts, admin)); setLoadError('') }
    catch (e: any) { setLoadError(`No pudimos cargar los datos: ${e.message}`) }
    setLoadedFor(auth.userId)
  }, [auth.userId, auth.role, auth.accounts, admin])
  useEffect(() => { void reload() }, [reload])

  const actions = useActions(auth, clients, setClients, reload)

  const session: Session = !auth.userId || !auth.role ? null : admin ? { role: 'admin' } : { role: 'cliente', clientId: auth.userId }
  const ready = auth.ready && (!auth.userId || loadedFor === auth.userId)
  const value: Ctx = useMemo(() => {
    const getClient = (id: string) => clients.find(c => c.id === id)
    return {
      ...actions, session, clients, getClient, me: session?.role === 'cliente' ? getClient(session.clientId) : undefined,
      ready, authError: auth.error || loadError, healthConsent: auth.healthConsent,
      logout: auth.signOut, signIn: auth.signIn, signUp: auth.signUp, requestReset: auth.requestReset,
      updatePassword: auth.updatePassword, acceptHealthConsent: auth.acceptHealthConsent, saveName: auth.saveName,
    }
  }, [actions, auth, clients, ready, loadError])

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

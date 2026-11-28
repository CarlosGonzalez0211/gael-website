import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Answers, Client, Evaluation, Measure, Plan, Routine, SessionLog, Session, ClientStatus } from '../types'
import { evaluateSafety } from '../engine/safety'
import { generateRoutine, parseInstruction, type BuildOpts } from '../engine/generator'
import { buildSeed } from '../data/seed'

/**
 * Estado global del prototipo. Todo vive en memoria + localStorage.
 * ⚠️ La base de datos y el backend se conectarán después: cada acción de este
 * archivo es el punto donde se sustituirá por una llamada a la API.
 */

interface Persisted { session: Session; clients: Client[] }
const KEY = 'gael-state-v2'
const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 9)}`
const nowIso = () => new Date().toISOString()

function load(): Persisted {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw) } catch { /* ignore */ }
  return { session: null, clients: buildSeed() }
}

interface Ctx {
  session: Session
  clients: Client[]
  me?: Client
  getClient: (id: string) => Client | undefined
  login: (role: 'cliente' | 'admin', clientId?: string) => void
  loginWithEmail: (email: string) => boolean
  logout: () => void
  register: (name: string, email: string, plan: Plan) => string
  resetDemo: () => void
  patch: (id: string, fn: (c: Client) => Client) => void
  submitQuestionnaire: (id: string, a: Answers) => void
  updateAnswers: (id: string, a: Answers) => void
  approve: (id: string, r: Routine) => void
  saveDraft: (id: string, r: Routine) => void
  regenerate: (id: string, opts: BuildOpts & { instruction?: string }) => void
  requestNewRoutine: (id: string, suggestionId?: string) => void
  decideRed: (id: string, d: 'autorizado' | 'info' | 'restringido' | 'pausado', text?: string) => void
  addNote: (id: string, text: string) => void
  notify: (id: string, text: string, from?: 'entrenador' | 'sistema') => void
  setPlan: (id: string, plan: Plan) => void
  setStatus: (id: string, s: ClientStatus) => void
  setReviewDate: (id: string, iso: string) => void
  logSession: (id: string, l: SessionLog) => void
  addMeasure: (id: string, m: Measure) => void
  submitEvaluation: (id: string, e: Omit<Evaluation, 'id' | 'date'>) => void
  newTicket: (id: string, subject: string, text: string) => void
  replyTicket: (id: string, ticketId: string, from: 'cliente' | 'entrenador', text: string) => void
  closeTicket: (id: string, ticketId: string) => void
  markRead: (id: string) => void
  dismissSuggestion: (id: string, sid: string) => void
  changePlanSelf: (id: string, plan: Plan) => void
  cancelSub: (id: string) => void
  renewSub: (id: string) => void
}

const StoreCtx = createContext<Ctx>(null as any)
export const useStore = () => useContext(StoreCtx)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [st, setSt] = useState<Persisted>(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(st)) } catch { /* ignore */ } }, [st])

  const patch = useCallback((id: string, fn: (c: Client) => Client) =>
    setSt(s => ({ ...s, clients: s.clients.map(c => (c.id === id ? fn(c) : c)) })), [])

  const log = (c: Client, text: string): Client => ({ ...c, activity: [{ date: nowIso(), text }, ...c.activity] })

  const value = useMemo<Ctx>(() => {
    const getClient = (id: string) => st.clients.find(c => c.id === id)
    const me = st.session?.role === 'cliente' ? getClient(st.session.clientId) : undefined
    return {
      session: st.session, clients: st.clients, me, getClient, patch,
      login: (role, clientId) => setSt(s => ({ ...s, session: role === 'admin' ? { role: 'admin' } : { role: 'cliente', clientId: clientId! } })),
      loginWithEmail: email => {
        const c = st.clients.find(x => x.email.toLowerCase() === email.toLowerCase())
        if (!c) return false
        setSt(s => ({ ...s, session: { role: 'cliente', clientId: c.id } })); return true
      },
      logout: () => setSt(s => ({ ...s, session: null })),
      resetDemo: () => { const seed = { session: null, clients: buildSeed() }; setSt(seed) },
      register: (name, email, plan) => {
        const id = uid('c')
        const c: Client = {
          id, name, email, plan, status: 'nuevo', registeredAt: nowIso(), history: [], notes: [], logs: [], measures: [], evaluations: [],
          notices: [{ id: uid('n'), date: nowIso(), text: plan === 'free' ? '¡Bienvenido! Explora la rutina de muestra y los contenidos gratuitos.' : '¡Bienvenido! Completa tu cuestionario para que preparemos tu programa.', read: false, from: 'sistema' }],
          payments: plan === 'free' ? [] : [{ id: uid('p'), date: nowIso(), amount: plan === 'plus' ? 219 : 259, concept: `Suscripción ${plan === 'plus' ? 'Plus' : 'Premium'}`, status: 'pagado' }],
          tickets: [], suggestions: [], activity: [{ date: nowIso(), text: 'Cuenta creada' }],
          renewalAt: plan === 'free' ? undefined : new Date(Date.now() + 30 * 86400000).toISOString(),
        }
        setSt(s => ({ session: { role: 'cliente', clientId: id }, clients: [c, ...s.clients] }))
        return id
      },
      submitQuestionnaire: (id, a) => patch(id, c => {
        const safety = evaluateSafety(a)
        let next: Client = { ...c, answers: a, safety, status: c.status === 'nuevo' ? 'activo' : c.status }
        next = log(next, `Cuestionario enviado · semáforo ${safety.semaforo}`)
        if (safety.semaforo === 'rojo') {
          next.redDecision = 'pendiente'
          next.draft = undefined
        } else {
          next.redDecision = undefined
          next.draft = generateRoutine(a, safety, { version: (c.history.length || 0) + (c.routine ? 2 : 1) })
          next = log(next, 'Borrador de rutina generado por la IA (pendiente de aprobación)')
        }
        return next
      }),
      updateAnswers: (id, a) => patch(id, c => log({ ...c, answers: { ...(c.answers ?? {}), ...a } }, 'Perfil actualizado por el cliente')),
      approve: (id, r) => patch(id, c => {
        const archived = c.routine ? [{ ...c.routine, status: 'archivada' as const }, ...c.history] : c.history
        const approved: Routine = { ...r, status: 'aprobada', approvedAt: nowIso() }
        let next: Client = { ...c, routine: approved, draft: undefined, history: archived, redDecision: c.redDecision === 'pendiente' ? 'autorizado' : c.redDecision }
        next.notices = [{ id: uid('n'), date: nowIso(), text: `Tu entrenador aprobó tu rutina "${approved.name}". Ya puedes empezar.`, read: false, from: 'entrenador' }, ...c.notices]
        return log(next, `Rutina v${approved.version} aprobada y asignada`)
      }),
      saveDraft: (id, r) => patch(id, c => ({ ...c, draft: r })),
      regenerate: (id, opts) => patch(id, c => {
        if (!c.answers || !c.safety) return c
        const extra = opts.instruction ? parseInstruction(opts.instruction) : {}
        const base = c.draft ?? c.routine
        const r = generateRoutine(c.answers, c.safety, {
          ...opts, ...extra, avoid: [...(opts.avoid ?? []), ...((extra as any).avoid ?? [])],
          setsDelta: (opts.setsDelta ?? 0) + ((extra as any).setsDelta ?? 0), version: base ? base.version + (c.draft ? 0 : 1) : 1,
        })
        return log({ ...c, draft: r }, `Nueva propuesta generada${opts.instruction ? `: "${opts.instruction}"` : ''}`)
      }),
      requestNewRoutine: (id, sid) => patch(id, c => {
        if (!c.answers || !c.safety) return c
        const r = generateRoutine(c.answers, c.safety, { version: (c.routine?.version ?? 0) + 1 })
        return log({ ...c, draft: r, suggestions: c.suggestions.map(s => (s.id === sid ? { ...s, dismissed: true } : s)) }, 'Nueva rutina solicitada por el entrenador')
      }),
      decideRed: (id, d, text) => patch(id, c => {
        let next: Client = { ...c, redDecision: d, infoRequest: d === 'info' ? text : c.infoRequest }
        if (d === 'autorizado' || d === 'restringido') {
          if (c.answers && c.safety) next.draft = generateRoutine(c.answers, { ...c.safety, semaforo: 'naranja' }, { version: 1 })
        }
        if (d === 'pausado') next.status = 'suspendido'
        const msg = d === 'info' ? `Tu entrenador necesita más información: ${text ?? ''}` : d === 'pausado' ? 'Por ahora no es apropiado iniciar un programa de entrenamiento. Tu entrenador te contactará.' : d === 'autorizado' ? 'Tu entrenador autorizó continuar. Estamos preparando tu programa.' : 'Tu entrenador preparará un programa restringido para ti.'
        next.notices = [{ id: uid('n'), date: nowIso(), text: msg, read: false, from: 'entrenador' }, ...c.notices]
        return log(next, `Decisión sobre semáforo rojo: ${d}`)
      }),
      addNote: (id, text) => patch(id, c => log({ ...c, notes: [{ id: uid('nt'), date: nowIso(), text }, ...c.notes] }, 'Nota privada agregada')),
      notify: (id, text, from = 'entrenador') => patch(id, c => log({ ...c, notices: [{ id: uid('n'), date: nowIso(), text, read: false, from }, ...c.notices] }, `Aviso enviado: ${text}`)),
      setPlan: (id, plan) => patch(id, c => log({ ...c, plan }, `Plan cambiado a ${plan}`)),
      setStatus: (id, s) => patch(id, c => log({ ...c, status: s }, `Estado cambiado a ${s}`)),
      setReviewDate: (id, iso) => patch(id, c => (c.routine ? log({ ...c, routine: { ...c.routine, reviewDate: iso } }, 'Fecha de revisión actualizada') : c)),
      logSession: (id, l) => patch(id, c => log({ ...c, logs: [l, ...c.logs.filter(x => x.id !== l.id)] }, l.completed ? `Sesión completada: ${l.sessionName}` : `Sesión en curso: ${l.sessionName}`)),
      addMeasure: (id, m) => patch(id, c => ({ ...c, measures: [...c.measures, m].sort((a, b) => a.date.localeCompare(b.date)) })),
      submitEvaluation: (id, e) => patch(id, c => {
        const ev: Evaluation = { ...e, id: uid('e'), date: nowIso() }
        const sug = [...c.suggestions]
        if (e.pain) sug.unshift({ id: uid('s'), date: nowIso(), dismissed: false, reason: `Reporta molestias o dolor (${e.painDetail || 'sin detalle'}). Conviene revisar ejercicios y posible semáforo.` })
        if (e.completedSessions !== 'todas' && !e.improved) sug.unshift({ id: uid('s'), date: nowIso(), dismissed: false, reason: 'Baja adherencia y sin mejoras percibidas: considerar adelantar la revisión y ajustar volumen.' })
        if (e.availabilityChanged || e.goalChange) sug.unshift({ id: uid('s'), date: nowIso(), dismissed: false, reason: 'Cambió su disponibilidad u objetivo: se recomienda generar una nueva rutina.' })
        if (e.difficulties) sug.unshift({ id: uid('s'), date: nowIso(), dismissed: false, reason: `Dificultades reportadas: "${e.difficulties}". Evaluar sustituciones.` })
        return log({ ...c, evaluations: [ev, ...c.evaluations], suggestions: sug }, 'Evaluación periódica enviada')
      }),
      newTicket: (id, subject, text) => patch(id, c => log({ ...c, tickets: [{ id: uid('t'), subject, status: 'abierto', date: nowIso(), messages: [{ from: 'cliente', date: nowIso(), text }] }, ...c.tickets] }, `Solicitud de soporte: ${subject}`)),
      replyTicket: (id, tid, from, text) => patch(id, c => ({ ...c, tickets: c.tickets.map(t => (t.id === tid ? { ...t, status: 'abierto', messages: [...t.messages, { from, date: nowIso(), text }] } : t)) })),
      closeTicket: (id, tid) => patch(id, c => ({ ...c, tickets: c.tickets.map(t => (t.id === tid ? { ...t, status: 'cerrado' } : t)) })),
      markRead: id => patch(id, c => ({ ...c, notices: c.notices.map(n => ({ ...n, read: true })) })),
      dismissSuggestion: (id, sid) => patch(id, c => ({ ...c, suggestions: c.suggestions.map(s => (s.id === sid ? { ...s, dismissed: true } : s)) })),
      changePlanSelf: (id, plan) => patch(id, c => log({
        ...c, plan, status: c.status === 'vencido' ? 'activo' : c.status,
        renewalAt: plan === 'free' ? undefined : new Date(Date.now() + 30 * 86400000).toISOString(),
        payments: plan === 'free' ? c.payments : [{ id: uid('p'), date: nowIso(), amount: plan === 'plus' ? 219 : 259, concept: `Suscripción ${plan === 'plus' ? 'Plus' : 'Premium'}`, status: 'pagado' }, ...c.payments],
      }, `Plan cambiado a ${plan}`)),
      cancelSub: id => patch(id, c => log({ ...c, plan: 'free', renewalAt: undefined }, 'Suscripción cancelada')),
      renewSub: id => patch(id, c => log({
        ...c, status: 'activo', renewalAt: new Date(Date.now() + 30 * 86400000).toISOString(),
        payments: [{ id: uid('p'), date: nowIso(), amount: c.plan === 'premium' ? 259 : 219, concept: `Renovación ${c.plan === 'premium' ? 'Premium' : 'Plus'}`, status: 'pagado' }, ...c.payments],
      }, 'Suscripción renovada')),
    }
  }, [st, patch])

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

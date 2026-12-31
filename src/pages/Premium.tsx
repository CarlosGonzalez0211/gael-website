/** Premium y extras: objetivos por etapas, calendario deportivo, informe mensual y cambios de ejercicio. */
import { useState } from 'react'
import { Alert, Empty, PageHead, PlanGate, fmtDate } from '../components/ui'
import { EXERCISES } from '../data/exercises'
import { getExercise } from '../engine/generator'
import { useStore } from '../state/store'
import type { CalendarEvent, Client, MonthlyReport, ReportData } from '../types'

const monthOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`

/** Se calcula solo con registros reales del mes. */
function buildReport(c: Client, month: string): ReportData {
  const inMonth = c.logs.filter(l => l.completed && l.date.slice(0, 7) === month.slice(0, 7))
  const best = (logs: Client['logs']) => logs.reduce<Record<string, number>>((m, l) => {
    for (const [ex, sets] of Object.entries(l.sets)) for (const s of sets) if (s.weight) m[ex] = Math.max(m[ex] ?? 0, s.weight)
    return m
  }, {})
  const before = best(c.logs.filter(l => l.date.slice(0, 7) < month.slice(0, 7)))
  const now = best(inMonth)
  const all = inMonth.flatMap(l => Object.values(l.sets).flat())
  const planned = (c.routine?.sessions.length ?? 0) * 4
  return {
    sessions: inMonth.length, planned, compliance: planned ? Math.min(100, Math.round((inMonth.length / planned) * 100)) : 0,
    sets: all.filter(s => s.reps).length, volumeKg: Math.round(all.reduce((a, s) => a + (s.reps ?? 0) * (s.weight ?? 0), 0)),
    improved: Object.keys(now).filter(ex => before[ex] && now[ex] > before[ex]).map(ex => `${getExercise(ex)?.name ?? ex}: ${before[ex]} → ${now[ex]} kg`),
  }
}

function ReportCard({ r }: { r: Pick<MonthlyReport, 'month' | 'data' | 'comment'> }) {
  const d = r.data
  return (
    <div className="card stack-s">
      <h3>{new Date(r.month + 'T12:00:00').toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })}</h3>
      <p>Sesiones: <b>{d.sessions}</b> de {d.planned || '—'} previstas ({d.compliance}%) · Series registradas: <b>{d.sets}</b> · Volumen: <b>{d.volumeKg} kg</b></p>
      {d.improved.length ? <ul>{d.improved.map(x => <li key={x}>{x}</li>)}</ul> : <p className="muted small">Todavía no hay datos suficientes para comparar cargas.</p>}
      {r.comment && <Alert tone="blue" title="Observaciones de tu entrenador">{r.comment}</Alert>}
    </div>
  )
}

export function Goals() {
  const { me } = useStore()
  if (!me) return null
  return (
    <div className="stack">
      <PageHead title="Mis objetivos" />
      <PlanGate need="premium" plan={me.plan}>
        {!me.stages?.length && <Empty title="Tu entrenador aún no define tus etapas" />}
        {me.stages?.map(s => <div key={s.id} className="card stack-s"><b>{s.stageGoal}</b><span className="small muted">Objetivo principal: {s.mainGoal} · Inicio {fmtDate(s.startsOn + 'T12:00:00')}{s.endedOn ? ` · Terminada ${fmtDate(s.endedOn + 'T12:00:00')}` : s.nextReview ? ` · Próxima revisión ${fmtDate(s.nextReview + 'T12:00:00')}` : ''}</span></div>)}
      </PlanGate>
    </div>
  )
}

export function SportsCalendar() {
  const { me, addEvent, removeEvent } = useStore()
  const blank = { activity: '', startsAt: '', durationMin: 60, priority: 'recreativa' as CalendarEvent['priority'], weekly: false }
  const [f, setF] = useState(blank)
  if (!me) return null
  const trainingDays = new Set(me.routine?.sessions.map(s => s.day))
  return (
    <div className="stack">
      <PageHead title="Calendario deportivo" sub="Partidos, competencias y otros deportes." />
      <PlanGate need="premium" plan={me.plan}>
        <form className="card stack" onSubmit={e => { e.preventDefault(); addEvent(me.id, { ...f, startsAt: new Date(f.startsAt).toISOString() }); setF(blank) }}>
          <div className="grid g2">
            <label className="field">Actividad<input id="activity" required value={f.activity} onChange={e => setF({ ...f, activity: e.target.value })} placeholder="Fútbol, running…" /></label>
            <label className="field">Fecha y hora<input id="startsAt" type="datetime-local" required value={f.startsAt} onChange={e => setF({ ...f, startsAt: e.target.value })} /></label>
            <label className="field">Duración (min)<input id="duration" type="number" min={10} value={f.durationMin} onChange={e => setF({ ...f, durationMin: Number(e.target.value) })} /></label>
            <label className="field">Prioridad<select id="priority" value={f.priority} onChange={e => setF({ ...f, priority: e.target.value as CalendarEvent['priority'] })}><option value="recreativa">Recreativa</option><option value="importante">Importante</option><option value="alta">Alta / competencia</option></select></label>
          </div>
          <label className="row"><input type="checkbox" checked={f.weekly} onChange={e => setF({ ...f, weekly: e.target.checked })} />Se repite cada semana</label>
          <div><button className="btn primary">Agregar</button></div>
        </form>
        {me.events?.map(ev => {
          const clash = trainingDays.has((new Date(ev.startsAt).getDay() + 6) % 7)
          return (
            <div key={ev.id} className="card row between">
              <div><b>{ev.activity}</b> <span className="small muted">· {new Date(ev.startsAt).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}{ev.weekly ? ' · semanal' : ''}</span>{clash && <div className="small">⚠ Coincide con un día de entrenamiento.</div>}</div>
              <button className="btn sm" onClick={() => removeEvent(ev.id)}>Quitar</button>
            </div>)
        })}
      </PlanGate>
    </div>
  )
}

export function Reports() {
  const { me } = useStore()
  if (!me) return null
  const reports = me.reports?.filter(r => r.published) ?? []
  return (
    <div className="stack">
      <PageHead title="Informes mensuales" actions={reports.length ? <button className="btn sm" onClick={() => window.print()}>Imprimir o guardar PDF</button> : undefined} />
      <PlanGate need="premium" plan={me.plan}>
        {!reports.length && <Empty title="Aún no hay informes" />}
        {reports.map(r => <ReportCard key={r.id} r={r} />)}
      </PlanGate>
    </div>
  )
}

/** Pedir el cambio de un ejercicio de la rutina; lo decide el entrenador. */
export function Swaps() {
  const { me, askSwap } = useStore()
  const [from, setFrom] = useState(''); const [to, setTo] = useState('')
  if (!me) return null
  const ids = [...new Set(me.routine?.sessions.flatMap(s => s.exercises.map(e => e.exerciseId)))]
  const options = Object.values(me.plan === 'premium' ? ALTERNATIVES(from) : SAME_PATTERN(from))
  return (
    <div className="stack">
      <PageHead title="Cambiar un ejercicio" sub="Tu entrenador aprueba el cambio antes de que aparezca en tu rutina." />
      <PlanGate need="plus" plan={me.plan}>
        {!ids.length ? <Empty title="Aún no tienes una rutina aprobada" /> : (
          <form className="card stack" onSubmit={e => { e.preventDefault(); askSwap(me.id, from, to); setFrom(''); setTo('') }}>
            <label className="field">Ejercicio de tu rutina<select id="from" required value={from} onChange={e => { setFrom(e.target.value); setTo('') }}><option value="">—</option>{ids.map(id => <option key={id} value={id}>{getExercise(id)?.name}</option>)}</select></label>
            <label className="field">Cambiar por<select id="to" required value={to} onChange={e => setTo(e.target.value)}><option value="">—</option>{options.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
            <div><button className="btn primary" disabled={!from || !to}>Solicitar cambio</button></div>
          </form>)}
        {me.swaps?.map(s => <div key={s.id} className="card small">{getExercise(s.from)?.name ?? 'Ejercicio anterior'} → {getExercise(s.to)?.name} · {s.status === 'pending' ? 'En revisión' : s.status === 'approved' ? 'Aceptado' : 'No aceptado'}</div>)}
      </PlanGate>
    </div>
  )
}

const ALTERNATIVES = (id: string) => { const e = getExercise(id); return e ? EXERCISES.filter(x => x.id !== e.id && x.primary === e.primary) : [] }
const SAME_PATTERN = (id: string) => { const e = getExercise(id); return e ? EXERCISES.filter(x => x.id !== e.id && x.primary === e.primary && x.pattern === e.pattern) : [] }

/** Sección del entrenador dentro de la ficha de cada cliente. */
export function TrainerExtras({ c }: { c: Client }) {
  const { addStage, endStage, publishReport, decideSwap } = useStore()
  const [stage, setStage] = useState({ mainGoal: '', stageGoal: '', nextReview: '' })
  const [month, setMonth] = useState(monthOf(new Date()).slice(0, 7))
  const [comment, setComment] = useState('')
  const data = buildReport(c, `${month}-01`)
  const pending = c.swaps?.filter(s => s.status === 'pending') ?? []
  return (
    <div className="stack">
      {pending.map(s => <Alert key={s.id} tone="blue" title="Solicitud de cambio de ejercicio"><div className="stack-s"><span>{getExercise(s.from)?.name ?? 'Ejercicio anterior'} → {getExercise(s.to)?.name}</span><div className="row"><button className="btn sm primary" onClick={() => decideSwap(c.id, s.id, true)}>Aceptar (crea borrador)</button><button className="btn sm" onClick={() => decideSwap(c.id, s.id, false)}>Rechazar</button></div></div></Alert>)}
      {c.plan === 'premium' && (
        <div className="grid g2">
          <div className="card stack"><h3>Objetivos por etapas</h3>
            <form className="stack-s" onSubmit={e => { e.preventDefault(); addStage(c.id, stage); setStage({ mainGoal: stage.mainGoal, stageGoal: '', nextReview: '' }) }}>
              <label className="field">Objetivo principal<input id="mainGoal" required value={stage.mainGoal} onChange={e => setStage({ ...stage, mainGoal: e.target.value })} /></label>
              <label className="field">Objetivo de la etapa<input id="stageGoal" required value={stage.stageGoal} onChange={e => setStage({ ...stage, stageGoal: e.target.value })} /></label>
              <label className="field">Próxima revisión<input id="nextReview" type="date" value={stage.nextReview} onChange={e => setStage({ ...stage, nextReview: e.target.value })} /></label>
              <div><button className="btn sm primary">Agregar etapa</button></div>
            </form>
            {c.stages?.map(s => <div key={s.id} className="row between small"><span>{s.stageGoal}</span>{s.endedOn ? <span className="muted">Terminada</span> : <button className="btn sm" onClick={() => endStage(s.id)}>Finalizar</button>}</div>)}
          </div>
          <div className="card stack-s"><h3>Informe mensual</h3>
            <label className="field">Mes<input id="month" type="month" value={month} onChange={e => e.target.value && setMonth(e.target.value)} /></label>
            <ReportCard r={{ month: `${month}-01`, data, comment: '' }} />
            <label className="field">Observaciones<textarea id="comment" value={comment} onChange={e => setComment(e.target.value)} /></label>
            <div><button className="btn sm primary" onClick={() => publishReport(c.id, `${month}-01`, data, comment)}>Publicar informe</button></div>
          </div>
        </div>)}
      {!!c.events?.length && <div className="card stack-s"><h3>Calendario deportivo</h3>{c.events.map(e => <div key={e.id} className="small">{e.activity} · {new Date(e.startsAt).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })} · prioridad {e.priority}</div>)}</div>}
    </div>
  )
}

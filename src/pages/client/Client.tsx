import { api } from '../../state/db'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useStore } from '../../state/store'
import { Alert, BarChart, Confirm, Empty, fmtDate, fmtMoney, daysUntil, Kpi, LineChart, PageHead, PlanBadge, PlanGate, SemaforoBadge, StatusBadge, Tabs, Video, planName } from '../../components/ui'
import { ExerciseDetail, ExerciseRow, SessionCard, WeekStrip } from '../../components/Exercise'
import { DAY_NAMES, GOAL_LABEL, getExercise } from '../../engine/generator'
import { EXERCISES, EQUIPMENT_GROUPS, MUSCLES, MUSCLE_LABEL } from '../../data/exercises'
import { FAQ, INJURIES, INJURY_DISCLAIMER, PLANS, SUPP_CATEGORIES, SUPP_FIELDS, SUPP_SAFETY, TIPS } from '../../data/content'
import type { Client, Plan, SessionLog } from '../../types'

const useMe = () => { const s = useStore(); return { ...s, me: s.me! } }
const todayIdx = () => (new Date().getDay() + 6) % 7

/* ───────────── Inicio ───────────── */
export function ClientHome() {
  const { me, markRead } = useMe()
  const unread = me.notices.filter(n => !n.read)
  const r = me.routine
  const today = r?.sessions.find(s => s.day === todayIdx())
  const doneToday = me.logs.some(l => l.completed && l.date.slice(0, 10) === new Date().toISOString().slice(0, 10))
  const expired = me.status === 'vencido'
  const tip = TIPS[new Date().getDate() % TIPS.length]
  const reviewIn = daysUntil(r?.reviewDate)
  const completed = me.logs.filter(l => l.completed).length
  const thisWeek = me.logs.filter(l => l.completed && Date.now() - new Date(l.date).getTime() < 7 * 86400000).length
  return (
    <div className="stack">
      <PageHead title={`Hola, ${me.name.split(' ')[0]}`} sub={r ? `Objetivo: ${GOAL_LABEL[r.goal]} · Plan de entrenamiento: ${r.name}` : 'Bienvenido a tu panel'} actions={<PlanBadge p={me.plan} />} />
      {expired && <Alert tone="amber" title="Tu suscripción venció">Renueva para recuperar el acceso a tu rutina y seguimiento. <Link to="/app/suscripcion">Ver opciones</Link></Alert>}
      {unread.length > 0 && (
        <Alert tone="blue" title={`Avisos nuevos (${unread.length})`}>
          <div className="stack-s">{unread.map(n => <div key={n.id}>{n.text} <span className="tiny muted">· {n.from === 'entrenador' ? 'Tu entrenador' : 'Plataforma'}, {fmtDate(n.date, false)}</span></div>)}</div>
          <div style={{ marginTop: 8 }}><button className="btn sm" onClick={() => markRead(me.id)}>Marcar como leídos</button></div>
        </Alert>
      )}
      {me.plan === 'free' && <Alert tone="blue" title="Estás en el plan gratuito">Explora la <Link to="/app/biblioteca">biblioteca</Link>, los <Link to="/app/tips">consejos</Link> y la <Link to="/rutina-muestra">rutina de muestra</Link>. Para recibir tu programa personalizado, <Link to="/app/suscripcion">elige Plus o Premium</Link>.</Alert>}
      {me.plan !== 'free' && !me.answers && <Alert tone="amber" title="Programa pendiente: completa tu cuestionario"><Link className="btn sm primary" to="/app/cuestionario">Empezar cuestionario</Link></Alert>}
      {me.safety?.semaforo === 'rojo' && !r && <Alert tone="red" title="🔴 Tu programa está pendiente de valoración">Tu entrenador está revisando tu caso. Te avisaremos aquí. <Link to="/app/resultado">Ver detalle</Link></Alert>}
      {me.answers && me.safety?.semaforo !== 'rojo' && !r && <Alert tone="amber" title="Tu programa está pendiente de asignación">Tu entrenador está revisando la propuesta de rutina. Te avisaremos cuando esté lista.</Alert>}

      {r && !expired && (
        <>
          <div className="grid g4">
            <Kpi value={thisWeek} label="Entrenamientos esta semana" /><Kpi value={completed} label="Entrenamientos totales" />
            <Kpi value={r.sessions.length} label="Sesiones por semana" /><Kpi value={reviewIn === undefined ? '—' : reviewIn > 0 ? `${reviewIn} d` : 'Hoy'} label="Próxima revisión de rutina" />
          </div>
          <div className="card stack">
            <div className="row between"><h3>Hoy</h3><span className="small muted">{DAY_NAMES[todayIdx()]}</span></div>
            {today ? (
              doneToday ? <p>✅ Ya completaste <b>{today.name}</b> hoy. Buen trabajo.</p> : (
                <>
                  <div className="row between"><div><b>{today.name}</b><div className="small muted">{today.muscles.join(', ')} · {today.exercises.length} ejercicios</div></div><Link className="btn primary" to={`/app/entrenamiento/${r.sessions.indexOf(today)}`}>Empezar entrenamiento</Link></div>
                  <Alert tone="" title={`Antes de entrenar · ${tip.t}`}>{tip.d}</Alert>
                </>
              )
            ) : <p>Hoy es día de descanso. Recuperarte también es parte del programa 💪 {r.sessions.length ? `Tu próxima sesión es ${nextSession(r.sessions.map(s => s.day), r.sessions)}.` : ''}</p>}
          </div>
          <div className="card stack-s"><h3>Resumen de tu rutina</h3><WeekStrip routine={r} /><div className="row"><Link to="/app/entrenamiento" className="btn sm">Ver mi entrenamiento</Link><span className="small muted">Actualizada: {fmtDate(r.approvedAt)} · Tu rutina sigue vigente</span></div></div>
        </>
      )}
      <div className="card row between"><div><b>Suscripción</b> <PlanBadge p={me.plan} /> <StatusBadge s={me.status} /></div><span className="small muted">{me.renewalAt ? `Renueva el ${fmtDate(me.renewalAt)}` : 'Sin renovación programada'}</span></div>
    </div>
  )
}
function nextSession(days: number[], sessions: { name: string; day: number }[]) {
  const t = todayIdx()
  const sorted = [...sessions].sort((a, b) => ((a.day - t + 7) % 7) - ((b.day - t + 7) % 7))
  const n = sorted.find(s => s.day !== t) ?? sorted[0]
  return `${n.name} el ${DAY_NAMES[n.day].toLowerCase()}`
}

/* ───────────── Mi entrenamiento ───────────── */
export function MyTraining() {
  const { me } = useMe()
  const [past, setPast] = useState(false)
  const r = me.routine
  if (me.plan === 'free') return <PlanGate need="plus" plan={me.plan} title="Tu rutina personalizada está en Plus y Premium"><></></PlanGate>
  if (!r) return <Empty title="Aún no tienes una rutina asignada">Tu programa está pendiente de asignación. Te avisaremos en cuanto tu entrenador lo apruebe.</Empty>
  return (
    <div className="stack">
      <PageHead title="Mi entrenamiento" sub={r.name} />
      <div className="grid g3">
        <Kpi value={r.sessions.length} label="Días de entrenamiento" /><Kpi value={r.intensity.replace(' (reducido por precauciones)', '')} label="Intensidad recomendada" /><Kpi value={fmtDate(r.approvedAt, false)} label="Fecha de actualización" />
      </div>
      {me.safety?.semaforo === 'naranja' && <Alert tone="amber" title="Programa con precauciones">Algunos ejercicios fueron adaptados por tu información de salud. Si aparece dolor nuevo, detén el ejercicio y avísanos.</Alert>}
      <div className="card stack-s"><h3>Semana</h3><WeekStrip routine={r} /></div>
      <div className="card soft"><b>Progresión:</b> <span className="muted">{r.progression}</span></div>
      <div className="stack">{r.sessions.map((s, i) => <SessionCard key={s.name} s={s} link={`/app/entrenamiento/${i}`} />)}</div>
      <div className="stack-s"><button className="btn sm" onClick={() => setPast(p => !p)}>{past ? 'Ocultar' : 'Ver'} sesiones anteriores ({me.logs.length})</button>
        {past && (me.logs.length ? <div className="table-wrap"><table><thead><tr><th>Fecha</th><th>Sesión</th><th className="num">Series registradas</th><th>Estado</th></tr></thead><tbody>{me.logs.map(l => <tr key={l.id}><td>{fmtDate(l.date)}</td><td>{l.sessionName}</td><td className="num">{Object.values(l.sets).reduce((a, s) => a + s.filter(x => x.reps).length, 0)}</td><td><StatusBadge s={l.completed ? 'activo' : 'borrador'} /></td></tr>)}</tbody></table></div> : <p className="muted small">Aún no hay sesiones registradas.</p>)}</div>
    </div>
  )
}

/* ───────────── Sesión (registro simplificado) ───────────── */
export function SessionRunner() {
  const { me, logSession } = useMe()
  const { idx } = useParams(); const nav = useNavigate()
  const s = me.routine?.sessions[Number(idx)]
  const [openId, setOpenId] = useState<string | null>(null)
  const existing = useMemo(() => me.logs.find(l => !l.completed && l.sessionName === s?.name), [me.logs, s])
  const [sets, setSets] = useState<SessionLog['sets']>(existing?.sets ?? {})
  const [id] = useState(() => existing?.id ?? crypto.randomUUID())
  if (!s || !me.routine) return <Empty title="Sesión no encontrada"><Link to="/app/entrenamiento">Volver a mi entrenamiento</Link></Empty>
  const prev = (exId: string) => me.logs.find(l => l.completed && l.sets[exId])?.sets[exId]
  const setVal = (exId: string, i: number, k: 'weight' | 'reps', v: string) => setSets(p => { const arr = [...(p[exId] ?? [])]; arr[i] = { ...arr[i], [k]: v === '' ? undefined : Number(v) }; return { ...p, [exId]: arr } })
  const total = s.exercises.reduce((a, e) => a + e.sets, 0)
  const logged = Object.values(sets).reduce((a, arr) => a + arr.filter(x => x?.reps).length, 0)
  const save = (completed: boolean) => { logSession(me.id, { id, date: new Date().toISOString(), sessionName: s.name, routineVersion: me.routine!.version, sets, completed }); if (completed) nav('/app/entrenamiento') }
  return (
    <div className="stack">
      <PageHead title={s.name} sub={`${DAY_NAMES[s.day]} · ${logged}/${total} series registradas`} actions={<Link className="btn sm" to="/app/entrenamiento">← Volver</Link>} />
      <div className="progressbar"><i style={{ width: `${(logged / total) * 100}%` }} /></div>
      <Alert tone="" title="Calentamiento">{s.warmup}</Alert>
      {s.exercises.map(pe => {
        const e = getExercise(pe.exerciseId)!; const pv = prev(pe.exerciseId)
        return (
          <div key={pe.exerciseId} className="card stack-s">
            <ExerciseRow pe={pe} open={openId === pe.exerciseId} onToggle={() => setOpenId(openId === pe.exerciseId ? null : pe.exerciseId)} />
            {pv && <p className="tiny muted">Última vez: {pv.map(x => `${x.weight ?? '—'} kg × ${x.reps ?? '—'}`).join(' · ')}</p>}
            {Array.from({ length: pe.sets }, (_, i) => (
              <div className="setrow" key={i}><span className="muted small">#{i + 1}</span>
                <input aria-label={`${e.name} serie ${i + 1} peso`} type="number" inputMode="decimal" placeholder="Peso (kg)" value={sets[pe.exerciseId]?.[i]?.weight ?? ''} onChange={ev => setVal(pe.exerciseId, i, 'weight', ev.target.value)} />
                <input aria-label={`${e.name} serie ${i + 1} repeticiones`} type="number" inputMode="numeric" placeholder={`Reps (${pe.reps})`} value={sets[pe.exerciseId]?.[i]?.reps ?? ''} onChange={ev => setVal(pe.exerciseId, i, 'reps', ev.target.value)} />
              </div>
            ))}
          </div>
        )
      })}
      {s.cardio && <Alert tone="" title="Cardio">{s.cardio}</Alert>}
      <div className="row"><button className="btn" onClick={() => save(false)}>Guardar y salir después</button><button className="btn primary lg" onClick={() => save(true)}>Confirmar sesión</button></div>
      <p className="tiny muted">El registro de pesos y repeticiones es opcional. Al confirmar, tus resultados quedan guardados para ti y para tu entrenador.</p>
    </div>
  )
}

/* ───────────── Mi progreso ───────────── */
export function Progress() {
  const { me, addMeasure } = useMe()
  const premium = me.plan === 'premium'
  const [m, setM] = useState({ weightKg: '', waistCm: '', chestCm: '', armCm: '' })
  const exIds = useMemo(() => [...new Set(me.logs.flatMap(l => Object.keys(l.sets)))], [me.logs])
  const [ex, setEx] = useState(exIds[0] ?? '')
  if (me.plan === 'free') return <PlanGate need="plus" plan={me.plan} title="El seguimiento de progreso está en Plus y Premium"><></></PlanGate>
  const w = me.measures.map(x => ({ label: fmtDate(x.date, false), value: x.weightKg }))
  const done = me.logs.filter(l => l.completed)
  const weeks = Array.from({ length: 6 }, (_, k) => { const end = Date.now() - (5 - k) * 7 * 86400000; return { label: `S${k + 1}`, value: done.filter(l => { const t = new Date(l.date).getTime(); return t <= end && t > end - 7 * 86400000 }).length } })
  const planned = me.routine?.sessions.length ?? 0
  const adherence = planned ? Math.round((weeks.slice(-4).reduce((a, x) => a + x.value, 0) / (planned * 4)) * 100) : 0
  const topSet = (l: SessionLog) => Math.max(0, ...(l.sets[ex] ?? []).map(s => s.weight ?? 0))
  const loadData = done.filter(l => l.sets[ex]).slice().reverse().map(l => ({ label: fmtDate(l.date, false), value: topSet(l) }))
  const first = me.measures[0]; const last = me.measures[me.measures.length - 1]
  return (
    <div className="stack">
      <PageHead title="Mi progreso" sub={premium ? 'Estadísticas avanzadas y comparativas' : 'Estadísticas básicas · las gráficas comparativas son Premium'} />
      <div className="grid g4">
        <Kpi value={done.length} label="Entrenamientos completados" /><Kpi value={`${Math.min(100, adherence)}%`} label="Constancia (4 semanas)" />
        <Kpi value={last ? `${last.weightKg} kg` : '—'} label="Peso actual" /><Kpi value={first && last ? `${(last.weightKg - first.weightKg > 0 ? '+' : '')}${(last.weightKg - first.weightKg).toFixed(1)} kg` : '—'} label="Cambio desde el inicio" />
      </div>
      <div className="grid g2">
        <div className="card stack-s"><h3>Peso corporal</h3><LineChart data={w} unit="kg" /></div>
        <div className="card stack-s"><h3>Entrenamientos por semana</h3><BarChart data={weeks} /></div>
      </div>
      <div className="card stack-s">
        <div className="row between"><h3>Evolución de cargas</h3>{exIds.length > 0 && <select value={ex} onChange={e => setEx(e.target.value)} style={{ maxWidth: 260 }} aria-label="Ejercicio">{exIds.map(id => <option key={id} value={id}>{getExercise(id)?.name}</option>)}</select>}</div>
        {exIds.length ? <LineChart data={loadData} unit="kg" /> : <p className="muted small">Registra pesos en tus sesiones para ver su evolución.</p>}
      </div>
      <PlanGate need="premium" plan={me.plan} title="Historial comparativo detallado (Premium)">
        <div className="card stack-s"><h3>Comparativa entre periodos</h3>
          {first && last ? <div className="table-wrap"><table><thead><tr><th>Medida</th><th className="num">Inicio</th><th className="num">Actual</th><th className="num">Cambio</th></tr></thead><tbody>
            {([['Peso (kg)', 'weightKg'], ['Cintura (cm)', 'waistCm'], ['Pecho (cm)', 'chestCm'], ['Brazo (cm)', 'armCm']] as const).map(([l, k]) => { const a = me.measures.find(x => x[k] !== undefined)?.[k]; const b = [...me.measures].reverse().find(x => x[k] !== undefined)?.[k]; return <tr key={k}><td>{l}</td><td className="num">{a ?? '—'}</td><td className="num">{b ?? '—'}</td><td className="num">{a !== undefined && b !== undefined ? (b - a > 0 ? '+' : '') + (b - a).toFixed(1) : '—'}</td></tr> })}</tbody></table></div> : <p className="muted small">Necesitas al menos dos mediciones.</p>}
        </div>
      </PlanGate>
      <form className="card stack" onSubmit={e => { e.preventDefault(); if (!m.weightKg) return; addMeasure(me.id, { date: new Date().toISOString(), weightKg: Number(m.weightKg), waistCm: m.waistCm ? Number(m.waistCm) : undefined, chestCm: m.chestCm ? Number(m.chestCm) : undefined, armCm: m.armCm ? Number(m.armCm) : undefined }); setM({ weightKg: '', waistCm: '', chestCm: '', armCm: '' }) }}>
        <h3>Registrar medición</h3>
        <div className="grid g4">
          <label className="field">Peso (kg)*<input type="number" step="0.1" value={m.weightKg} onChange={e => setM({ ...m, weightKg: e.target.value })} /></label>
          <label className="field">Cintura (cm)<input type="number" step="0.1" value={m.waistCm} onChange={e => setM({ ...m, waistCm: e.target.value })} /></label>
          <label className="field">Pecho (cm)<input type="number" step="0.1" value={m.chestCm} onChange={e => setM({ ...m, chestCm: e.target.value })} /></label>
          <label className="field">Brazo (cm)<input type="number" step="0.1" value={m.armCm} onChange={e => setM({ ...m, armCm: e.target.value })} /></label>
        </div>
        <div><button className="btn primary" disabled={!m.weightKg}>Guardar medición</button> <span className="tiny muted">Las medidas corporales son opcionales.</span></div>
      </form>
    </div>
  )
}

/* ───────────── Seguimiento y evaluaciones ───────────── */
export function FollowUp() {
  const { me, submitEvaluation } = useMe()
  const every = me.plan === 'premium' ? 14 : 28
  const last = me.evaluations[0]
  const due = last ? new Date(new Date(last.date).getTime() + every * 86400000) : new Date(new Date(me.routine?.approvedAt ?? Date.now()).getTime() + every * 86400000)
  const dueIn = Math.ceil((due.getTime() - Date.now()) / 86400000)
  const blank = { feeling: 3, completedSessions: 'casi' as const, improved: true, difficulties: '', pain: false, painDetail: '', availabilityChanged: false, goalChange: false }
  const [f, setF] = useState(blank); const [sent, setSent] = useState(false)
  if (me.plan === 'free') return <PlanGate need="plus" plan={me.plan}><></></PlanGate>
  const yn = (k: 'improved' | 'pain' | 'availabilityChanged' | 'goalChange', label: string) => (
    <div className="stack-s"><span style={{ fontWeight: 500 }}>{label}</span><div className="opts">{[[true, 'Sí'], [false, 'No']].map(([v, l]) => <label key={String(v)} className={`opt ${f[k] === v ? 'on' : ''}`}><input type="radio" name={k} checked={f[k] === v} onChange={() => setF({ ...f, [k]: v })} />{l as string}</label>)}</div></div>)
  return (
    <div className="stack">
      <PageHead title="Seguimiento y evaluaciones" sub={`Tu plan se evalúa cada ${me.plan === 'premium' ? '2' : '4'} semanas.`} />
      <Alert tone={dueIn <= 0 ? 'amber' : 'blue'} title={dueIn <= 0 ? 'Tu evaluación está disponible' : `Próxima evaluación en ${dueIn} días (${fmtDate(due.toISOString())})`}>Puedes enviarla cuando quieras si hubo cambios en tu entrenamiento.</Alert>
      {sent ? <Alert tone="green" title="Evaluación enviada">Gracias. Tu entrenador revisará la información y decidirá si es necesario ajustar tu programa.</Alert> : (
        <form className="card stack" onSubmit={e => { e.preventDefault(); submitEvaluation(me.id, f); setSent(true); setF(blank) }}>
          <h3>Cuestionario de seguimiento</h3>
          <label className="field">¿Cómo has sentido tus entrenamientos? ({f.feeling}/5)<input type="range" min={1} max={5} value={f.feeling} onChange={e => setF({ ...f, feeling: Number(e.target.value) })} /></label>
          <div className="stack-s"><span style={{ fontWeight: 500 }}>¿Has podido completar las sesiones programadas?</span><div className="opts">{[['todas', 'Todas'], ['casi', 'Casi todas'], ['pocas', 'Pocas']].map(([v, l]) => <label key={v} className={`opt ${f.completedSessions === v ? 'on' : ''}`}><input type="radio" name="cs" checked={f.completedSessions === v} onChange={() => setF({ ...f, completedSessions: v as any })} />{l}</label>)}</div></div>
          {yn('improved', '¿Has notado mejoras en tu rendimiento?')}
          <label className="field">¿Has tenido dificultades con algún ejercicio?<textarea value={f.difficulties} onChange={e => setF({ ...f, difficulties: e.target.value })} /></label>
          {yn('pain', '¿Has presentado molestias o dolor?')}
          {f.pain && <label className="field">Cuéntanos dónde y cómo<textarea value={f.painDetail} onChange={e => setF({ ...f, painDetail: e.target.value })} /></label>}
          {yn('availabilityChanged', '¿Ha cambiado tu disponibilidad para entrenar?')}
          {yn('goalChange', '¿Deseas modificar tu objetivo?')}
          <div><button className="btn primary">Enviar evaluación</button></div>
        </form>
      )}
      <div className="card stack-s"><h3>Historial de evaluaciones</h3>{me.evaluations.length ? <div className="list">{me.evaluations.map(e => <div key={e.id} className="row between"><span>{fmtDate(e.date)}</span><span className="small muted">Sensación {e.feeling}/5 · Sesiones: {e.completedSessions}{e.pain ? ' · reportó dolor' : ''}</span></div>)}</div> : <p className="muted small">Aún no has enviado evaluaciones.</p>}</div>
    </div>
  )
}

/* ───────────── Biblioteca de ejercicios ───────────── */
export function Library() {
  const { me } = useMe()
  const [q, setQ] = useState(''); const [mu, setMu] = useState(''); const [eq, setEq] = useState('')
  const free = me.plan === 'free'
  const list = EXERCISES.filter(e => (!q || e.name.toLowerCase().includes(q.toLowerCase())) && (!mu || e.primary === mu || e.secondary.includes(mu)) && (!eq || e.equip.includes(eq)))
  const shown = free ? list.slice(0, 6) : list
  return (
    <div className="stack">
      <PageHead title="Biblioteca de ejercicios" sub={free ? 'Vista de muestra · la biblioteca completa está en Plus y Premium' : `${EXERCISES.length} ejercicios en la biblioteca de muestra`} />
      <div className="grid g3">
        <input type="text" placeholder="Buscar ejercicio…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar" />
        <select value={mu} onChange={e => setMu(e.target.value)} aria-label="Grupo muscular"><option value="">Todos los músculos</option>{MUSCLES.map(m => <option key={m} value={m}>{MUSCLE_LABEL[m]}</option>)}</select>
        <select value={eq} onChange={e => setEq(e.target.value)} aria-label="Equipamiento"><option value="">Todo el equipamiento</option><option value="peso-corporal">Peso corporal</option><option value="gym">Gimnasio</option>{EQUIPMENT_GROUPS.flatMap(g => g.items).slice(0, 20).map(i => <option key={i.id} value={i.id}>{i.label}</option>)}</select>
      </div>
      <div className="grid g3">{shown.map(e => <Link key={e.id} to={`/app/biblioteca/${e.id}`} className="card stack-s" style={{ textDecoration: 'none', color: 'inherit' }}><b>{e.name}</b><span className="small muted">{MUSCLE_LABEL[e.primary]}{e.secondary.length ? ` · ${e.secondary.join(', ')}` : ''}</span><span className="badge" style={{ alignSelf: 'flex-start' }}>{e.pattern}</span></Link>)}</div>
      {!shown.length && <Empty title="Sin resultados">Prueba con otros filtros.</Empty>}
      {free && list.length > 6 && <Alert tone="blue">Hay {list.length - 6} ejercicios más en Plus y Premium. <Link to="/app/suscripcion">Ver planes</Link></Alert>}
    </div>
  )
}
export function LibraryDetail() {
  const { id } = useParams(); const e = getExercise(id!)
  if (!e) return <Empty title="Ejercicio no encontrado"><Link to="/app/biblioteca">Volver</Link></Empty>
  return <div className="stack"><PageHead title={e.name} sub={`${MUSCLE_LABEL[e.primary]} · nivel ${e.minLevel}`} actions={<Link className="btn sm" to="/app/biblioteca">← Biblioteca</Link>} /><div className="card"><ExerciseDetail id={e.id} /></div></div>
}

/* ───────────── Suplementación ───────────── */
const SUPP_DRAFTS: Record<string, Record<string, string>> = {
  Creatina: { '¿Qué es?': 'Compuesto que el cuerpo produce y que también se obtiene de carnes y pescados. La forma más estudiada es el monohidrato.', '¿Cómo funciona?': 'Aumenta las reservas de fosfocreatina del músculo, que ayuda a regenerar energía en esfuerzos cortos e intensos.', Beneficios: 'Puede mejorar la fuerza, la potencia y el rendimiento en series repetidas, y apoyar la ganancia de masa magra junto con el entrenamiento de fuerza.', '¿Para quién puede ser útil?': 'Personas que entrenan fuerza o esfuerzos intensos y repetidos.', 'Forma de consumo': 'Dosis estudiadas: 3–5 g al día, de forma constante. No requiere ciclos.', 'Ventajas y desventajas': 'Una de las más respaldadas y económicas. Puede aumentar el peso corporal por retención de agua intramuscular.', 'Efectos adversos': 'Molestias digestivas en algunas personas; aumento de peso corporal.', 'Contraindicaciones y precauciones': 'Consultar a un profesional si hay enfermedad renal o se toman medicamentos que afecten el riñón.', 'Evidencia científica': 'Nivel de respaldo alto. Referencias por agregar.' },
  Cafeína: { '¿Qué es?': 'Estimulante del sistema nervioso central presente en café, té y bebidas energéticas.', '¿Cómo funciona?': 'Bloquea receptores de adenosina, lo que reduce la percepción de fatiga.', Beneficios: 'Puede mejorar el rendimiento, la atención y reducir el esfuerzo percibido.', '¿Para quién puede ser útil?': 'Personas con sesiones exigentes o con poca energía antes de entrenar.', 'Forma de consumo': 'Dosis estudiadas: 3–6 mg/kg, 30–60 min antes. Empezar con dosis bajas.', 'Ventajas y desventajas': 'Efecto rápido y económico; puede afectar el sueño si se consume tarde.', 'Efectos adversos': 'Nerviosismo, palpitaciones, insomnio, molestias digestivas.', 'Contraindicaciones y precauciones': 'Precaución con hipertensión, arritmias, ansiedad, embarazo y medicamentos estimulantes.', 'Evidencia científica': 'Nivel de respaldo alto. Referencias por agregar.' },
  'Proteína en polvo': { '¿Qué es?': 'Concentrado de proteína, normalmente de suero de leche (whey).', '¿Cómo funciona?': 'Aporta aminoácidos para reparar y construir tejido muscular.', Beneficios: 'Facilita llegar a la ingesta diaria de proteína cuando la alimentación no alcanza.', '¿Para quién puede ser útil?': 'Quien tiene dificultad para cubrir su proteína con alimentos.', 'Forma de consumo': 'Se usa como complemento de la dieta; lo que importa es el total diario de proteína.', 'Ventajas y desventajas': 'Práctica y de buena digestibilidad; no es necesaria si la dieta ya cubre la proteína.', 'Efectos adversos': 'Molestias digestivas, sobre todo con intolerancia a la lactosa.', 'Contraindicaciones y precauciones': 'Alergia a la proteína de leche; consultar si hay enfermedad renal o hepática.', 'Evidencia científica': 'Nivel de respaldo alto como complemento. Referencias por agregar.' },
}
export function Supplements() {
  const { name } = useParams()
  const [q, setQ] = useState('')
  if (name) {
    const d = SUPP_DRAFTS[decodeURIComponent(name)]
    return (
      <div className="stack">
        <PageHead title={decodeURIComponent(name)} sub="Ficha informativa" actions={<Link className="btn sm" to="/app/suplementos">← Suplementos</Link>} />
        <Alert tone="amber" title="Borrador pendiente de validación">{d ? 'Contenido preliminar. Debe ser revisado por el entrenador y complementado con referencias bibliográficas antes de publicarse.' : 'Esta ficha aún no tiene contenido. Debe redactarse con evidencia científica y referencias.'}</Alert>
        <div className="card stack">{SUPP_FIELDS.map(f => <div key={f}><h4>{f}</h4><p className="muted small">{d?.[f] ?? 'Pendiente de redacción.'}</p></div>)}</div>
        <Alert tone="blue" title="Información educativa"><ul style={{ margin: 0, paddingLeft: 18 }}>{SUPP_SAFETY.map(s => <li key={s}>{s}</li>)}</ul></Alert>
      </div>
    )
  }
  return (
    <div className="stack">
      <PageHead title="Suplementación deportiva" sub="Fichas informativas. No se recomienda ningún suplemento de forma automática." />
      <input type="text" placeholder="Buscar suplemento…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar suplemento" style={{ maxWidth: 360 }} />
      {SUPP_CATEGORIES.map(c => { const items = c.items.filter(i => i.toLowerCase().includes(q.toLowerCase())); return items.length ? (
        <div key={c.title} className="stack-s"><h3>{c.title}</h3><div className="opts">{items.map(i => <Link key={i} to={`/app/suplementos/${encodeURIComponent(i)}`} className="opt" style={{ textDecoration: 'none', color: 'inherit' }}>{i}{SUPP_DRAFTS[i] ? '' : <span className="tiny muted"> · pendiente</span>}</Link>)}</div></div>) : null })}
      <Alert tone="" title="Seguridad">{SUPP_SAFETY[0]} {SUPP_SAFETY[1]}</Alert>
    </div>
  )
}

/* ───────────── Lesiones ───────────── */
export function Injuries() {
  const [q, setQ] = useState(''); const [open, setOpen] = useState<string | null>(null)
  const list = INJURIES.filter(i => (i.name + i.zone).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="stack">
      <PageHead title="Lesiones frecuentes en el entrenamiento" sub="Las 50 más comunes: mecanismo, manejo conservador inicial y cuándo consultar." />
      <Alert tone="amber" title="Aviso">{INJURY_DISCLAIMER}</Alert>
      <input type="text" placeholder="Buscar por nombre o zona…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar lesión" style={{ maxWidth: 360 }} />
      <div className="stack-s">{list.map(i => (
        <details className="faq" key={i.name} open={open === i.name} onToggle={e => (e.currentTarget.open ? setOpen(i.name) : open === i.name && setOpen(null))}>
          <summary><span>{i.name} <span className="badge" style={{ marginLeft: 8 }}>{i.zone}</span></span></summary>
          <div className="ans stack-s"><p><b>Mecanismo de lesión:</b> pendiente de redacción.</p><p><b>Manejo conservador inicial:</b> pendiente de redacción.</p><p><b>Cuándo consultar a un profesional:</b> pendiente de redacción.</p><p className="tiny">{INJURY_DISCLAIMER}</p></div>
        </details>))}</div>
    </div>
  )
}

/* ───────────── Tips ───────────── */
export function TipsLibrary() {
  const [on, setOn] = useState(() => { try { return localStorage.getItem('gael-tip-alert') !== '0' } catch { return true } })
  return (
    <div className="stack">
      <PageHead title="Consejos de rendimiento" sub="Recibes uno como alerta antes de cada entrenamiento." />
      <label className="opt" style={{ alignSelf: 'flex-start' }}><input type="checkbox" checked={on} onChange={e => { setOn(e.target.checked); try { localStorage.setItem('gael-tip-alert', e.target.checked ? '1' : '0') } catch { /* ignore */ } }} />Mostrar alerta antes de cada entrenamiento</label>
      <div className="grid g3">{TIPS.map(t => <div key={t.t} className="card stack-s"><h3>{t.t}</h3><p className="muted small">{t.d}</p></div>)}</div>
    </div>
  )
}

/* ───────────── Suscripción ───────────── */
export function Subscription() {
  const { me } = useMe()
  const days = daysUntil(me.renewalAt)
  const [sp] = useSearchParams()
  const [busy, setBusy] = useState(false); const [error, setError] = useState('')
  const pay = async (body: object) => {
    setBusy(true); setError('')
    try { window.location.assign((await api<{ url: string }>('stripe', body)).url) }
    catch (e: any) { setError(e.message); setBusy(false) }
  }
  return (
    <div className="stack">
      <PageHead title="Mi suscripción" actions={<StatusBadge s={me.status} />} />
      {me.status === 'vencido' && <Alert tone="amber" title="Tu suscripción venció">Escribe a tu entrenador para renovarla.</Alert>}
      {sp.get('pago') === 'ok' && <Alert tone="green">Gracias. Estamos confirmando tu pago; si tu plan no cambia en un momento, recarga la página.</Alert>}
      {error && <div className="err">{error}</div>}
      <div className="grid g3"><Kpi value={planName(me.plan)} label="Plan actual" /><Kpi value={me.plan === 'free' ? '$0' : fmtMoney(me.plan === 'plus' ? 219 : 259)} label="Precio mensual" /><Kpi value={me.renewalAt ? `${fmtDate(me.renewalAt, false)}${days !== undefined ? ` (${days} d)` : ''}` : '—'} label={me.cancels ? 'Tu acceso termina' : 'Próxima renovación'} /></div>
      <div className="grid g3">{PLANS.map(p => (
        <div key={p.id} className={`card plan ${me.plan === p.id ? 'hl' : ''}`}>
          <div className="row between"><h3>{p.name}</h3>{me.plan === p.id && <span className="badge blue">Plan actual</span>}</div>
          <div><span className="price">{p.price ? fmtMoney(p.price) : '$0'}</span> <span className="muted small">{p.period}</span></div>
          <ul>{p.features.slice(0, 5).map(f => <li key={f}>{f}</li>)}</ul>
          {p.price > 0 && me.plan !== p.id && <button className="btn primary" style={{ marginTop: 'auto' }} disabled={busy} onClick={() => {
            if (!me.billing || window.confirm(`¿Cambiar a ${p.name}? La diferencia se ajusta en tu próximo cobro.`)) void pay({ action: 'checkout', plan: p.id })
          }}>{me.billing ? `Cambiar a ${p.name}` : `Suscribirme a ${p.name}`}</button>}
        </div>))}</div>
      {me.billing && <div><button className="btn" disabled={busy} onClick={() => void pay({ action: 'portal' })}>Administrar tarjeta o cancelar</button></div>}
      <div className="card stack-s"><h3>Historial de pagos</h3>
        {me.payments.length ? <div className="table-wrap"><table><thead><tr><th>Fecha</th><th>Concepto</th><th className="num">Monto</th><th>Estado</th></tr></thead><tbody>{me.payments.map(p => <tr key={p.id}><td>{fmtDate(p.date)}</td><td>{p.concept}</td><td className="num">{fmtMoney(p.amount)}</td><td><StatusBadge s={p.status} /></td></tr>)}</tbody></table></div> : <p className="muted small">Sin pagos registrados.</p>}
        <p className="tiny muted">Los pagos se procesan con Stripe; aquí no se guardan datos de tu tarjeta.</p></div>
    </div>
  )
}

/* ───────────── Perfil ───────────── */
export function Profile() {
  const { me, updateAnswers, saveName } = useMe()
  const a = me.answers ?? {}
  const [f, setF] = useState({ nombre: me.name, edad: a.edad ?? '', pesoKg: a.pesoKg ?? '', estaturaCm: a.estaturaCm ?? '', objetivo: a.objetivo ?? '', dias: a.dias ?? '', duracion: a.duracion ?? '', evita: a.evita ?? '' })
  const [saved, setSaved] = useState(false)
  const [notif, setNotif] = useState({ correo: true, recordatorios: true })
  return (
    <div className="stack">
      <PageHead title="Mi perfil y configuración" />
      <form className="card stack" onSubmit={e => { e.preventDefault(); if (f.nombre.trim()) void saveName(f.nombre.trim()); updateAnswers(me.id, { nombre: f.nombre, edad: Number(f.edad) || undefined, pesoKg: Number(f.pesoKg) || undefined, estaturaCm: Number(f.estaturaCm) || undefined, objetivo: f.objetivo || undefined, dias: String(f.dias), duracion: f.duracion, evita: f.evita }); setSaved(true) }}>
        <h3>Datos personales y objetivos</h3>
        <div className="grid g2">
          <label className="field">Nombre<input type="text" value={f.nombre} onChange={e => setF({ ...f, nombre: e.target.value })} /></label>
          <label className="field">Edad<input type="number" value={f.edad} onChange={e => setF({ ...f, edad: e.target.value })} /></label>
          <label className="field">Peso (kg)<input type="number" step="0.1" value={f.pesoKg} onChange={e => setF({ ...f, pesoKg: e.target.value })} /></label>
          <label className="field">Estatura (cm)<input type="number" value={f.estaturaCm} onChange={e => setF({ ...f, estaturaCm: e.target.value })} /></label>
          <label className="field">Objetivo<select value={f.objetivo} onChange={e => setF({ ...f, objetivo: e.target.value })}><option value="">—</option>{Object.entries(GOAL_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="field">Días por semana<select value={f.dias} onChange={e => setF({ ...f, dias: e.target.value })}><option value="">—</option>{[1, 2, 3, 4, 5, 6, 7].map(n => <option key={n}>{n}</option>)}</select></label>
          <label className="field">Tiempo por sesión<select value={f.duracion} onChange={e => setF({ ...f, duracion: e.target.value })}><option value="">—</option>{[['<45', '< 45 min'], ['45-60', '45–60 min'], ['60-90', '60–90 min'], ['90-120', '90–120 min'], ['>120', '> 2 h']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        </div>
        <label className="field">Ejercicios que prefieres evitar<textarea value={f.evita} onChange={e => setF({ ...f, evita: e.target.value })} /></label>
        <p className="small muted">Si cambias tu objetivo, disponibilidad o salud, tu entrenador decidirá si hace falta una nueva rutina.</p>
        <div className="row"><button className="btn primary">Guardar cambios</button>{saved && <span className="small" style={{ color: 'var(--green)' }}>Guardado</span>}</div>
      </form>
      <div className="card stack-s"><h3>Cuestionario y salud</h3><div className="row"><SemaforoBadge s={me.safety?.semaforo} /><Link className="btn sm" to="/app/cuestionario">Actualizar cuestionario</Link></div><p className="tiny muted">Si cambió tu estado de salud, vuelve a responder el cuestionario para revisar tu programa.</p></div>
      <div className="card stack-s"><h3>Notificaciones</h3>
        {([['correo', 'Recibir avisos por correo'], ['recordatorios', 'Recordatorios de entrenamiento y evaluaciones']] as const).map(([k, l]) => <label key={k} className="row"><input type="checkbox" checked={notif[k]} onChange={e => setNotif({ ...notif, [k]: e.target.checked })} />{l}</label>)}</div>
      <div className="card stack-s"><h3>Cuenta</h3><div className="row"><Link className="btn" to="/nueva-contrasena">Cambiar contraseña</Link><Link className="btn" to="/privacidad">Aviso de privacidad</Link><Link className="btn" to="/terminos">Términos</Link></div></div>
    </div>
  )
}

/* ───────────── Soporte ───────────── */
export function Support() {
  const { me, newTicket, replyTicket } = useMe()
  const [t, setT] = useState({ subject: '', text: '' }); const [reply, setReply] = useState<Record<string, string>>({})
  return (
    <div className="stack">
      <PageHead title="Atención al cliente" sub="Resolvemos tus dudas aquí mismo, dentro de la plataforma." />
      <div className="card stack-s"><h3>Preguntas frecuentes</h3>{FAQ.slice(0, 5).map(f => <details className="faq" key={f.q}><summary>{f.q}</summary><div className="ans">{f.a}</div></details>)}</div>
      <form className="card stack" onSubmit={e => { e.preventDefault(); newTicket(me.id, t.subject, t.text); setT({ subject: '', text: '' }) }}>
        <h3>Nueva solicitud</h3>
        <label className="field">Asunto<input type="text" value={t.subject} onChange={e => setT({ ...t, subject: e.target.value })} required /></label>
        <label className="field">Mensaje<textarea value={t.text} onChange={e => setT({ ...t, text: e.target.value })} required /></label>
        <div><button className="btn primary">Enviar</button></div>
      </form>
      <div className="stack"><h3>Mis solicitudes</h3>{me.tickets.length === 0 && <p className="muted small">No tienes solicitudes.</p>}
        {me.tickets.map(tk => (
          <div key={tk.id} className="card stack-s"><div className="row between"><b>{tk.subject}</b><StatusBadge s={tk.status} /></div>
            <div className="chat">{tk.messages.map((m, i) => <div key={i} className={`msg ${m.from === 'cliente' ? 'me' : ''}`}><div className="tiny muted">{m.from === 'cliente' ? 'Tú' : 'Entrenador'} · {fmtDate(m.date, false)}</div>{m.text}</div>)}</div>
            {tk.status === 'abierto' && <form className="row" style={{ flexWrap: 'nowrap' }} onSubmit={e => { e.preventDefault(); if (reply[tk.id]) { replyTicket(me.id, tk.id, 'cliente', reply[tk.id]); setReply({ ...reply, [tk.id]: '' }) } }}><input type="text" className="grow" placeholder="Escribe una respuesta…" value={reply[tk.id] ?? ''} onChange={e => setReply({ ...reply, [tk.id]: e.target.value })} aria-label="Respuesta" /><button className="btn sm primary">Enviar</button></form>}
          </div>))}</div>
    </div>
  )
}
export type { Client }

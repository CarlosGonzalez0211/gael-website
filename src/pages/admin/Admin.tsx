import { TrainerExtras } from '../Premium'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../state/store'
import { Alert, Confirm, Empty, fmtDate, fmtMoney, Kpi, PageHead, PlanBadge, SemaforoBadge, StatusBadge, Tabs, daysUntil } from '../../components/ui'
import { ExerciseRow } from '../../components/Exercise'
import { DAY_NAMES, GOAL_LABEL, SYSTEMS, SPLIT_BONUS, BASE_SETS, getExercise } from '../../engine/generator'
import { EXERCISES, MUSCLE_LABEL } from '../../data/exercises'
import { INJURIES, SUPP_CATEGORIES } from '../../data/content'
import type { Client, Plan, Routine } from '../../types'

const needsReview = (c: Client) => c.safety && c.safety.semaforo === 'rojo' && c.redDecision === 'pendiente'

/* ───────────── Inicio ───────────── */
export function AdminHome() {
  const { clients } = useStore()
  const reds = clients.filter(needsReview)
  const pending = clients.filter(c => c.draft)
  const tickets = clients.flatMap(c => c.tickets.filter(t => t.status === 'abierto').map(t => ({ c, t })))
  const suggestions = clients.flatMap(c => c.suggestions.filter(s => !s.dismissed).map(s => ({ c, s })))
  const noQ = clients.filter(c => c.plan !== 'free' && !c.answers)
  return (
    <div className="stack">
      <PageHead title="Inicio" sub="Resumen del negocio y actividades pendientes" />
      <div className="grid g4">
        <Kpi value={clients.length} label="Clientes registrados" to="/admin/clientes" />
        <Kpi value={clients.filter(c => c.status === 'activo' && c.plan !== 'free').length} label="Suscripciones activas" to="/admin/clientes" />
        <Kpi value={pending.length} label="Rutinas por aprobar" to="/admin/rutinas" />
        <Kpi value={tickets.length} label="Solicitudes de soporte" to="/admin/soporte" />
      </div>
      {reds.length > 0 && <Alert tone="red" title={`🔴 ${reds.length} cliente(s) requieren revisión`}><div className="stack-s">{reds.map(c => <div key={c.id}><Link to={`/admin/clientes/${c.id}`}>{c.name}</Link> · {c.safety!.reasons[0]}</div>)}</div></Alert>}
      <div className="grid g2">
        <div className="card stack-s"><h3>Rutinas pendientes de aprobación</h3>{pending.length ? <div className="list">{pending.map(c => <Link key={c.id} to={`/admin/rutinas/${c.id}`} className="row between" style={{ textDecoration: 'none', color: 'inherit' }}><span>{c.name}</span><span className="row"><SemaforoBadge s={c.safety?.semaforo} /><span className="small muted">{c.draft!.systemName}</span></span></Link>)}</div> : <p className="muted small">Todo al día.</p>}</div>
        <div className="card stack-s"><h3>Cuestionarios por revisar</h3>{[...clients.filter(c => c.safety && c.safety.semaforo !== 'verde')].length ? <div className="list">{clients.filter(c => c.safety && c.safety.semaforo !== 'verde').map(c => <Link key={c.id} to="/admin/cuestionarios" className="row between" style={{ textDecoration: 'none', color: 'inherit' }}><span>{c.name}</span><SemaforoBadge s={c.safety!.semaforo} /></Link>)}</div> : <p className="muted small">Sin casos naranja o rojo.</p>}</div>
        <div className="card stack-s"><h3>Sugerencias de la IA</h3>{suggestions.length ? <div className="list">{suggestions.map(({ c, s }) => <div key={s.id} className="stack-s"><b>{c.name}</b><span className="small muted">{s.reason}</span><Link className="small" to={`/admin/clientes/${c.id}`}>Revisar →</Link></div>)}</div> : <p className="muted small">Sin sugerencias.</p>}</div>
        <div className="card stack-s"><h3>Alertas</h3><div className="list small">
          {noQ.map(c => <div key={c.id}>{c.name} pagó y aún no responde el cuestionario.</div>)}
          {clients.filter(c => c.status === 'vencido').map(c => <div key={c.id}>Suscripción vencida: {c.name}.</div>)}
          {clients.filter(c => c.routine && (daysUntil(c.routine.reviewDate) ?? 99) <= 7).map(c => <div key={c.id}>Revisión de rutina próxima: {c.name} ({fmtDate(c.routine!.reviewDate, false)}).</div>)}
          {!noQ.length && !clients.some(c => c.status === 'vencido') && <p className="muted">Sin alertas.</p>}</div></div>
      </div>
    </div>
  )
}

/* ───────────── Clientes ───────────── */
const FILTERS = [['todos', 'Todos'], ['nuevos', 'Nuevos'], ['activos', 'Activos'], ['pendientes', 'Pendientes'], ['vencidos', 'Vencidos'], ['suspendidos', 'Suspendidos']] as const
export function Clients() {
  const { clients } = useStore(); const nav = useNavigate()
  const [f, setF] = useState<(typeof FILTERS)[number][0]>('todos'); const [q, setQ] = useState('')
  const rows = clients.filter(c => {
    const m = f === 'todos' || (f === 'nuevos' && (c.status === 'nuevo' || Date.now() - new Date(c.registeredAt).getTime() < 7 * 86400000)) || (f === 'activos' && c.status === 'activo') || (f === 'pendientes' && (!!c.draft || (c.plan !== 'free' && !c.answers) || needsReview(c))) || (f === 'vencidos' && c.status === 'vencido') || (f === 'suspendidos' && c.status === 'suspendido')
    return m && (c.name + c.email).toLowerCase().includes(q.toLowerCase())
  })
  const rut = (c: Client) => c.routine ? 'Asignada' : c.draft ? 'Pendiente' : 'Sin asignar'
  return (
    <div className="stack">
      <PageHead title="Gestión de clientes" sub={`${clients.length} personas registradas`} />
      <div className="row between"><Tabs tabs={FILTERS.map(([id, label]) => ({ id, label }))} value={f} onChange={setF} /><input type="text" placeholder="Buscar nombre o correo…" value={q} onChange={e => setQ(e.target.value)} style={{ maxWidth: 260 }} aria-label="Buscar" /></div>
      <div className="table-wrap"><table>
        <thead><tr><th>Nombre</th><th>Correo</th><th>Plan</th><th>Estado</th><th>Semáforo</th><th>Rutina</th><th>Registro</th></tr></thead>
        <tbody>{rows.map(c => <tr key={c.id} className="click" onClick={() => nav(`/admin/clientes/${c.id}`)}><td><Link to={`/admin/clientes/${c.id}`} onClick={e => e.stopPropagation()}>{c.name}</Link></td><td>{c.email}</td><td><PlanBadge p={c.plan} /></td><td><StatusBadge s={c.status} /></td><td><SemaforoBadge s={c.safety?.semaforo} /></td><td><StatusBadge s={rut(c) === 'Asignada' ? 'aprobada' : rut(c) === 'Pendiente' ? 'borrador' : 'nuevo'} /> <span className="tiny muted">{rut(c)}</span></td><td>{fmtDate(c.registeredAt)}</td></tr>)}</tbody>
      </table></div>
      {!rows.length && <Empty title="Sin resultados" />}
    </div>
  )
}

const TABS = [['info', 'Información'], ['cuestionario', 'Cuestionario'], ['rutina', 'Rutina'], ['progreso', 'Progreso'], ['historial', 'Historial'], ['notas', 'Notas y avisos']] as const
export function ClientFile() {
  const { id } = useParams(); const s = useStore(); const c = s.getClient(id!)
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('info')
  const [note, setNote] = useState(''); const [notice, setNotice] = useState(''); const [info, setInfo] = useState('')
  if (!c) return <Empty title="Cliente no encontrado"><Link to="/admin/clientes">Volver</Link></Empty>
  const a = c.answers ?? {}
  const sug = c.suggestions.filter(x => !x.dismissed)
  return (
    <div className="stack">
      <PageHead title={c.name} sub={c.email} actions={<><PlanBadge p={c.plan} /><StatusBadge s={c.status} /><SemaforoBadge s={c.safety?.semaforo} /></>} />
      {needsReview(c) && (
        <Alert tone="red" title="🔴 Cliente requiere revisión">
          <div className="stack-s"><ul style={{ margin: 0, paddingLeft: 18 }}>{c.safety!.reasons.map(r => <li key={r}>{r}</li>)}</ul>
            <div className="row"><button className="btn sm primary" onClick={() => s.decideRed(c.id, 'autorizado')}>A. Autorizar continuar</button><button className="btn sm" onClick={() => s.decideRed(c.id, 'restringido')}>C. Crear programa restringido</button><Confirm danger label="D. No apropiado: pausar" onConfirm={() => s.decideRed(c.id, 'pausado')} /></div>
            <div className="row" style={{ flexWrap: 'nowrap' }}><input type="text" className="grow" placeholder="B. Solicitar información adicional (ej. diagnóstico y restricciones del médico)" value={info} onChange={e => setInfo(e.target.value)} aria-label="Información adicional" /><button className="btn sm" disabled={!info} onClick={() => { s.decideRed(c.id, 'info', info); setInfo('') }}>Solicitar</button></div></div>
        </Alert>)}
      {c.redDecision === 'info' && c.infoRequest && <Alert tone="amber" title="Información solicitada al cliente">{c.infoRequest}</Alert>}
      {sug.map(x => <Alert key={x.id} tone="blue" title="Sugerencia de la IA"><div className="stack-s"><span>{x.reason}</span><div className="row"><button className="btn sm primary" onClick={() => s.requestNewRoutine(c.id, x.id)}>Solicitar nueva rutina</button><button className="btn sm" onClick={() => s.dismissSuggestion(c.id, x.id)}>Descartar</button></div></div></Alert>)}
      {c.draft && <Alert tone="amber" title="Hay una rutina pendiente de aprobación"><Link className="btn sm primary" to={`/admin/rutinas/${c.id}`}>Revisar rutina</Link></Alert>}
      <TrainerExtras c={c} />
      <Tabs tabs={TABS.map(([id, label]) => ({ id, label }))} value={tab} onChange={setTab} />

      {tab === 'info' && (
        <div className="grid g2">
          <div className="card stack-s"><h3>Información personal</h3><dl className="small" style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '6px 16px' }}><dt className="muted">Edad</dt><dd>{a.edad ?? '—'}</dd><dt className="muted">Sexo</dt><dd>{a.sexo ?? '—'}</dd><dt className="muted">Registro</dt><dd>{fmtDate(c.registeredAt)}</dd></dl></div>
          <div className="card stack-s"><h3>Información física</h3><dl className="small" style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '6px 16px' }}><dt className="muted">Peso</dt><dd>{a.pesoKg ? `${a.pesoKg} kg` : '—'}</dd><dt className="muted">Estatura</dt><dd>{a.estaturaCm ? `${a.estaturaCm} cm` : '—'}</dd><dt className="muted">Objetivo</dt><dd>{a.objetivo ? GOAL_LABEL[a.objetivo as keyof typeof GOAL_LABEL] : '—'}</dd></dl></div>
          <div className="card stack-s"><h3>Plan y vigencia</h3>
            <div className="row"><select value={c.plan} onChange={e => s.setPlan(c.id, e.target.value as Plan)} aria-label="Plan" style={{ maxWidth: 160 }}><option value="free">Free</option><option value="plus">Plus</option><option value="premium">Premium</option></select><span className="small muted">Renueva: {fmtDate(c.renewalAt)}</span></div>
            <div className="row">{c.status === 'suspendido' ? <button className="btn sm primary" onClick={() => s.setStatus(c.id, 'activo')}>Reactivar cuenta</button> : <Confirm danger label="Suspender cuenta" onConfirm={() => s.setStatus(c.id, 'suspendido')} />}</div></div>
          <div className="card stack-s"><h3>Pagos</h3>{c.payments.length ? <div className="list small">{c.payments.map(p => <div key={p.id} className="row between"><span>{fmtDate(p.date)} · {p.concept}</span><span>{fmtMoney(p.amount)} <StatusBadge s={p.status} /></span></div>)}</div> : <p className="muted small">Sin pagos.</p>}</div>
        </div>)}

      {tab === 'cuestionario' && (c.answers ? <div className="stack">
        <div className="card stack-s"><div className="row between"><h3>Cribado de seguridad</h3><SemaforoBadge s={c.safety?.semaforo} /></div><ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{c.safety?.reasons.map(r => <li key={r}>{r}</li>)}</ul>{!!c.safety?.needsInfo.length && <p className="small muted">Información pendiente: {c.safety.needsInfo.join(' ')}</p>}{!!c.safety?.restrictedJoints.length && <p className="small">Articulaciones restringidas: <b>{c.safety.restrictedJoints.join(', ')}</b></p>}</div>
        <div className="card"><h3 style={{ marginBottom: 8 }}>Respuestas</h3><div className="table-wrap" style={{ border: 0 }}><table><tbody>{Object.entries(a).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)).map(([k, v]) => <tr key={k}><td className="muted" style={{ width: 200 }}>{k}</td><td>{typeof v === 'object' ? <code className="tiny" style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(v)}</code> : String(v)}</td></tr>)}</tbody></table></div></div></div> : <Empty title="Sin cuestionario">El cliente aún no lo ha respondido.</Empty>)}

      {tab === 'rutina' && (c.routine ? <div className="stack">
        <div className="card stack-s"><div className="row between"><div><h3>{c.routine.name}</h3><span className="small muted">v{c.routine.version} · aprobada {fmtDate(c.routine.approvedAt)} · {c.routine.intensity}</span></div><Link className="btn sm" to={`/admin/rutinas/${c.id}`}>Gestionar</Link></div>
          <label className="field" style={{ maxWidth: 260 }}>Fecha orientativa de revisión<input type="date" value={c.routine.reviewDate.slice(0, 10)} onChange={e => e.target.value && s.setReviewDate(c.id, new Date(e.target.value).toISOString())} /></label></div>
        {c.routine.sessions.map(se => <div key={se.name} className="card"><b>{se.name}</b> <span className="small muted">· {DAY_NAMES[se.day]}</span>{se.exercises.map(pe => <ExerciseRow key={pe.exerciseId} pe={pe} />)}</div>)}</div> : <Empty title="Sin rutina asignada">{c.draft ? <Link to={`/admin/rutinas/${c.id}`}>Revisar el borrador</Link> : 'Aún no hay rutina.'}</Empty>)}

      {tab === 'progreso' && <div className="stack"><div className="grid g3"><Kpi value={c.logs.filter(l => l.completed).length} label="Sesiones completadas" /><Kpi value={c.measures.at(-1)?.weightKg ?? '—'} label="Último peso (kg)" /><Kpi value={c.evaluations.length} label="Evaluaciones" /></div>
        <div className="card stack-s"><h3>Evaluaciones</h3>{c.evaluations.length ? <div className="list small">{c.evaluations.map(e => <div key={e.id}><b>{fmtDate(e.date)}</b> · sensación {e.feeling}/5 · sesiones: {e.completedSessions} · mejora: {e.improved ? 'sí' : 'no'}{e.difficulties ? ` · dificultades: ${e.difficulties}` : ''}{e.pain ? ` · dolor: ${e.painDetail}` : ''}</div>)}</div> : <p className="muted small">Sin evaluaciones.</p>}</div>
        <div className="card stack-s"><h3>Sesiones registradas</h3>{c.logs.length ? <div className="table-wrap"><table><thead><tr><th>Fecha</th><th>Sesión</th><th className="num">Series</th></tr></thead><tbody>{c.logs.slice(0, 15).map(l => <tr key={l.id}><td>{fmtDate(l.date)}</td><td>{l.sessionName}</td><td className="num">{Object.values(l.sets).reduce((x, a2) => x + a2.filter(z => z.reps).length, 0)}</td></tr>)}</tbody></table></div> : <p className="muted small">Sin registros.</p>}</div></div>}

      {tab === 'historial' && <div className="stack">
        <div className="card stack-s"><h3>Rutinas anteriores</h3>{c.history.length ? <div className="list small">{c.history.map(r => <div key={r.id} className="row between"><span>{r.name} · v{r.version}</span><span className="muted">{fmtDate(r.approvedAt)}</span></div>)}</div> : <p className="muted small">Sin rutinas archivadas.</p>}</div>
        <div className="card stack-s"><h3>Todo lo registrado y enviado</h3><div className="list small">{c.activity.map((x, i) => <div key={i} className="row between"><span>{x.text}</span><span className="muted">{fmtDate(x.date)}</span></div>)}</div></div></div>}

      {tab === 'notas' && <div className="grid g2">
        <div className="card stack"><h3>Notas privadas</h3><p className="tiny muted">Solo tú las ves. El cliente nunca tiene acceso.</p>
          <form className="stack-s" onSubmit={e => { e.preventDefault(); if (note) { s.addNote(c.id, note); setNote('') } }}><textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Ej.: necesita mejorar su técnica en sentadilla…" aria-label="Nueva nota" /><div><button className="btn sm primary" disabled={!note}>Agregar nota</button></div></form>
          <div className="list small">{c.notes.map(n => <div key={n.id}><div className="tiny muted">{fmtDate(n.date)}</div>{n.text}</div>)}</div></div>
        <div className="card stack"><h3>Enviar aviso al cliente</h3>
          <form className="stack-s" onSubmit={e => { e.preventDefault(); if (notice) { s.notify(c.id, notice); setNotice('') } }}><textarea value={notice} onChange={e => setNotice(e.target.value)} aria-label="Aviso" /><div><button className="btn sm primary" disabled={!notice}>Enviar aviso</button></div></form>
          <div className="list small">{c.notices.map(n => <div key={n.id}>{n.text} <span className="tiny muted">· {fmtDate(n.date, false)}{n.read ? ' · leído' : ''}</span></div>)}</div></div></div>}
    </div>
  )
}

/* ───────────── Cuestionarios ───────────── */
export function AdminQuestionnaires() {
  const { clients } = useStore()
  const list = [...clients].filter(c => c.answers).sort((a, b) => ({ rojo: 0, naranja: 1, verde: 2 } as any)[a.safety!.semaforo] - ({ rojo: 0, naranja: 1, verde: 2 } as any)[b.safety!.semaforo])
  return (
    <div className="stack">
      <PageHead title="Cuestionarios" sub="Ordenados por prioridad de revisión" />
      <Alert tone="amber" title="Reglas provisionales">Las reglas del semáforo son una implementación inicial de la estructura (condición → estado → control → síntomas → tratamiento → restricciones → decisión). Deben completarse con ACSM, PAR-Q+/ePARmed-X+ y guías clínicas antes de lanzar.</Alert>
      <div className="table-wrap"><table><thead><tr><th>Cliente</th><th>Semáforo</th><th>Motivo principal</th><th>Decisión</th></tr></thead>
        <tbody>{list.map(c => <tr key={c.id}><td><Link to={`/admin/clientes/${c.id}`}>{c.name}</Link></td><td><SemaforoBadge s={c.safety!.semaforo} /></td><td className="small">{c.safety!.reasons[0]}</td><td>{c.redDecision ? <StatusBadge s={c.redDecision === 'pendiente' ? 'pendiente' : c.redDecision === 'pausado' ? 'suspendido' : 'activo'} /> : <span className="muted small">—</span>} <span className="tiny muted">{c.redDecision ?? ''}</span></td></tr>)}</tbody></table></div>
    </div>
  )
}

/* ───────────── Rutinas ───────────── */
export function AdminRoutines() {
  const { clients } = useStore()
  const pending = clients.filter(c => c.draft); const active = clients.filter(c => c.routine)
  return (
    <div className="stack">
      <PageHead title="Gestión de rutinas" sub="Crear, modificar, asignar y aprobar" />
      <div className="stack-s"><h3>Pendientes de aprobación ({pending.length})</h3>
        {pending.length ? <div className="table-wrap"><table><thead><tr><th>Cliente</th><th>Sistema propuesto</th><th>Semáforo</th><th>Versión</th><th /></tr></thead><tbody>{pending.map(c => <tr key={c.id}><td>{c.name}</td><td>{c.draft!.systemName}</td><td><SemaforoBadge s={c.safety?.semaforo} /></td><td>v{c.draft!.version}</td><td><Link className="btn sm primary" to={`/admin/rutinas/${c.id}`}>Revisar</Link></td></tr>)}</tbody></table></div> : <p className="muted small">No hay borradores pendientes.</p>}</div>
      <div className="stack-s"><h3>Rutinas asignadas ({active.length})</h3>
        <div className="table-wrap"><table><thead><tr><th>Cliente</th><th>Rutina</th><th>Aprobada</th><th>Revisión</th><th /></tr></thead><tbody>{active.map(c => { const d = daysUntil(c.routine!.reviewDate); return <tr key={c.id}><td>{c.name}</td><td>{c.routine!.name}</td><td>{fmtDate(c.routine!.approvedAt)}</td><td>{fmtDate(c.routine!.reviewDate, false)} {d !== undefined && d <= 7 && <span className="badge amber">{d <= 0 ? 'vencida' : `en ${d} d`}</span>}</td><td><Link className="btn sm" to={`/admin/rutinas/${c.id}`}>Gestionar</Link></td></tr> })}</tbody></table></div></div>
    </div>
  )
}

export function RoutineEditor() {
  const { id } = useParams(); const s = useStore(); const nav = useNavigate(); const c = s.getClient(id!)
  const [instr, setInstr] = useState(''); const [openEx, setOpenEx] = useState<string | null>(null)
  if (!c) return <Empty title="Cliente no encontrado" />
  const r = c.draft
  if (!r) return (
    <div className="stack"><PageHead title={`Rutina de ${c.name}`} actions={<Link className="btn sm" to={`/admin/clientes/${c.id}`}>← Ficha</Link>} />
      {c.safety?.semaforo === 'rojo' && c.redDecision === 'pendiente' ? <Alert tone="red" title="Semáforo rojo">No se genera rutina hasta que decidas cómo proceder en la <Link to={`/admin/clientes/${c.id}`}>ficha del cliente</Link>.</Alert> : <Empty title="No hay borrador pendiente">{c.answers ? <button className="btn primary" onClick={() => s.regenerate(c.id, {})}>Generar propuesta con IA</button> : 'El cliente aún no responde el cuestionario.'}</Empty>}
      {c.routine && <Link className="btn" to={`/admin/clientes/${c.id}`}>Ver rutina actual</Link>}</div>)
  const update = (fn: (r: Routine) => Routine) => s.saveDraft(c.id, fn(r))
  const best = r.ranking[0]
  const setEx = (si: number, ei: number, k: 'sets' | 'rir' | 'restSec' | 'reps', v: string) => update(x => ({ ...x, sessions: x.sessions.map((se, i) => i !== si ? se : { ...se, exercises: se.exercises.map((e, j) => j !== ei ? e : { ...e, [k]: k === 'reps' ? v : Number(v) }) }) }))
  const swap = (si: number, ei: number, exId: string) => update(x => ({ ...x, sessions: x.sessions.map((se, i) => i !== si ? se : { ...se, exercises: se.exercises.map((e, j) => j !== ei ? e : { ...e, exerciseId: exId }) }) }))
  return (
    <div className="stack">
      <PageHead title={`Revisión de rutina · ${c.name}`} sub={`Borrador v${r.version} · ${GOAL_LABEL[r.goal]} · nivel ${r.level}`} actions={<><SemaforoBadge s={c.safety?.semaforo} /><Link className="btn sm" to={`/admin/clientes/${c.id}`}>← Ficha</Link></>} />
      {c.safety?.semaforo === 'naranja' && <Alert tone="amber" title="Caso naranja: revisión manual recomendada"><ul style={{ margin: 0, paddingLeft: 18 }}>{c.safety.reasons.map(x => <li key={x}>{x}</li>)}</ul></Alert>}
      <div className="grid g2">
        <div className="card stack-s"><h3>Sistema de entrenamiento</h3>
          <p className="small muted">La IA puntuó cada sistema y explica su elección. Los splits reciben +{SPLIT_BONUS} puntos por ser el método principal en la mayoría de los casos. Puedes elegir otro.</p>
          <div className="stack-s">{r.ranking.slice(0, 6).map(sc => (
            <div key={sc.id} className="stack-s" style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
              <div className="row between" style={{ flexWrap: 'nowrap' }}><label className="row" style={{ flexWrap: 'nowrap' }}><input type="radio" name="sys" checked={r.systemId === sc.id} onChange={() => s.regenerate(c.id, { systemId: sc.id })} /><b className="small">{sc.name}</b></label><span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}>{sc.score}/100</span></div>
              <div className="rank-bar"><i style={{ width: `${sc.score}%` }} /></div>
              <p className="tiny muted">{[...sc.reasons.slice(0, 2), ...sc.penalties.slice(0, 1).map(p => `⚠ ${p}`)].join(' · ')}</p>
            </div>))}</div>
          <p className="tiny muted">Mejor opción según la IA: {best.name} ({best.score}).</p></div>
        <div className="card stack-s"><h3>Parámetros de la propuesta</h3>
          <dl className="small" style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '6px 16px' }}>
            <dt className="muted">Intensidad (por nivel)</dt><dd>{r.intensity}</dd>
            <dt className="muted">Series/músculo/semana</dt><dd>{r.setsPerMuscle} <span className="muted">(base {BASE_SETS}, ajustada por recuperación, tiempo, deporte y lesiones)</span></dd>
            <dt className="muted">Progresión</dt><dd>{r.progression}</dd></dl>
          {r.substitutions.length > 0 && <Alert tone="amber" title="Sustituciones por lesión o restricción"><ul style={{ margin: 0, paddingLeft: 18 }}>{r.substitutions.map(x => <li key={x}>{x}</li>)}</ul></Alert>}
          <label className="field">Instrucciones para la IA<textarea value={instr} onChange={e => setInstr(e.target.value)} placeholder="Ej.: menos volumen · sin sentadilla · más volumen" /></label>
          <div className="row"><button className="btn sm" disabled={!instr} onClick={() => { s.regenerate(c.id, { systemId: r.systemId, instruction: instr }); setInstr('') }}>Regenerar con instrucciones</button><button className="btn sm" onClick={() => s.regenerate(c.id, {})}>Regenerar desde cero</button></div>
          <p className="tiny muted">Simulación local de la IA: entiende “más/menos volumen” y “sin &lt;ejercicio&gt;”. En producción se conecta al servicio de IA.</p></div>
      </div>
      {r.sessions.map((se, si) => (
        <div key={se.name} className="card stack-s"><div className="row between"><h3>{se.name}</h3><select value={se.day} aria-label="Día" style={{ maxWidth: 140 }} onChange={e => update(x => ({ ...x, sessions: x.sessions.map((q, i) => i === si ? { ...q, day: Number(e.target.value) } : q) }))}>{DAY_NAMES.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></div>
          <div className="table-wrap" style={{ border: 0 }}><table><thead><tr><th>Ejercicio</th><th className="num">Series</th><th>Reps</th><th className="num">RIR</th><th className="num">Desc. (s)</th></tr></thead><tbody>
            {se.exercises.map((pe, ei) => { const e = getExercise(pe.exerciseId)!; const alts = EXERCISES.filter(x => x.primary === e.primary && x.id !== e.id)
              return <tr key={ei}><td><select value={pe.exerciseId} aria-label="Ejercicio" onChange={ev => swap(si, ei, ev.target.value)} style={{ minWidth: 200 }}><option value={e.id}>{e.name}</option>{alts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></td>
                <td className="num"><input type="number" value={pe.sets} min={1} max={8} style={{ width: 64 }} aria-label="Series" onChange={ev => setEx(si, ei, 'sets', ev.target.value)} /></td>
                <td><input type="text" value={pe.reps} style={{ width: 84 }} aria-label="Repeticiones" onChange={ev => setEx(si, ei, 'reps', ev.target.value)} /></td>
                <td className="num"><input type="number" value={pe.rir} min={0} max={5} style={{ width: 64 }} aria-label="RIR" onChange={ev => setEx(si, ei, 'rir', ev.target.value)} /></td>
                <td className="num"><input type="number" value={pe.restSec} step={15} style={{ width: 80 }} aria-label="Descanso" onChange={ev => setEx(si, ei, 'restSec', ev.target.value)} /></td></tr> })}</tbody></table></div>
          <p className="tiny muted">{se.warmup}{se.cardio ? ` · Cardio: ${se.cardio}` : ''}</p></div>))}
      <div className="card stack-s"><h3>Fecha orientativa de revisión</h3><input type="date" style={{ maxWidth: 220 }} value={r.reviewDate.slice(0, 10)} onChange={e => e.target.value && update(x => ({ ...x, reviewDate: new Date(e.target.value).toISOString() }))} aria-label="Fecha de revisión" /></div>
      <div className="row" style={{ position: 'sticky', bottom: 0, background: 'var(--bg)', padding: '12px 0' }}>
        <button className="btn primary lg" onClick={() => { s.approve(c.id, r); nav(`/admin/clientes/${c.id}`) }}>Aprobar y enviar al cliente</button>
        <span className="small muted">La rutina anterior (si existe) queda guardada en el historial.</span></div>
    </div>
  )
}

/* ───────────── Biblioteca ───────────── */
export function AdminLibrary() {
  const [q, setQ] = useState(''); const [sel, setSel] = useState<string | null>(null)
  const list = EXERCISES.filter(e => e.name.toLowerCase().includes(q.toLowerCase()))
  const e = sel ? getExercise(sel) : undefined
  return (
    <div className="stack">
      <PageHead title="Biblioteca de ejercicios" sub={`${EXERCISES.length} ejercicios · los metadatos de equipo, nivel y articulaciones los usa el motor para filtrar y sustituir`} actions={<button className="btn primary" disabled title="Se activará con la base de datos">+ Nuevo ejercicio</button>} />
      <input type="text" placeholder="Buscar…" value={q} onChange={e2 => setQ(e2.target.value)} style={{ maxWidth: 320 }} aria-label="Buscar" />
      <div className="table-wrap"><table><thead><tr><th>Ejercicio</th><th>Músculo</th><th>Patrón</th><th>Nivel</th><th>Articulaciones</th><th>Equipo</th></tr></thead><tbody>{list.map(x => <tr key={x.id} className="click" onClick={() => setSel(x.id)}><td><b>{x.name}</b></td><td>{MUSCLE_LABEL[x.primary]}</td><td>{x.pattern}</td><td>{x.minLevel}</td><td className="small">{x.stress.join(', ') || '—'}</td><td className="tiny muted">{x.equip.join(', ')}</td></tr>)}</tbody></table></div>
      {e && <div className="card stack-s"><div className="row between"><h3>{e.name}</h3><button className="btn sm" onClick={() => setSel(null)}>Cerrar</button></div><p className="small">{e.how}</p><p className="small muted">Errores: {e.mistakes.join(' · ')}</p><p className="small muted">Variantes: {e.variants.join(' · ')}</p><p className="tiny muted">La edición de ejercicios y la carga de videos se activarán con la base de datos y el almacenamiento.</p></div>}
    </div>
  )
}

/* ───────────── Seguimiento ───────────── */
export function AdminProgress() {
  const { clients } = useStore()
  const rows = clients.filter(c => c.routine).map(c => { const done = c.logs.filter(l => l.completed); const last = done[0]; return { c, done: done.length, last, w: c.measures.at(-1)?.weightKg, evals: c.evaluations.length } })
  return (
    <div className="stack">
      <PageHead title="Seguimiento y progreso" sub="Resultados y evolución por cliente" />
      <div className="table-wrap"><table><thead><tr><th>Cliente</th><th>Plan</th><th className="num">Sesiones</th><th>Última sesión</th><th className="num">Peso (kg)</th><th className="num">Evaluaciones</th></tr></thead>
        <tbody>{rows.map(({ c, done, last, w, evals }) => <tr key={c.id}><td><Link to={`/admin/clientes/${c.id}`}>{c.name}</Link></td><td><PlanBadge p={c.plan} /></td><td className="num">{done}</td><td>{last ? fmtDate(last.date) : '—'}</td><td className="num">{w ?? '—'}</td><td className="num">{evals}</td></tr>)}</tbody></table></div>
    </div>
  )
}

/* ───────────── Pagos ───────────── */
export function AdminPayments() {
  const { clients } = useStore()
  const pays = clients.flatMap(c => c.payments.map(p => ({ c, p }))).sort((a, b) => b.p.date.localeCompare(a.p.date))
  const mrr = clients.filter(c => c.status === 'activo').reduce((a, c) => a + (c.plan === 'plus' ? 219 : c.plan === 'premium' ? 259 : 0), 0)
  return (
    <div className="stack">
      <PageHead title="Suscripciones y pagos" />
      <div className="grid g4"><Kpi value={fmtMoney(mrr)} label="Ingreso mensual recurrente (activos)" /><Kpi value={clients.filter(c => c.plan === 'plus' && c.status === 'activo').length} label="Plus activos" /><Kpi value={clients.filter(c => c.plan === 'premium' && c.status === 'activo').length} label="Premium activos" /><Kpi value={clients.filter(c => c.status === 'vencido').length} label="Vencidos" /></div>
      <div className="table-wrap"><table><thead><tr><th>Fecha</th><th>Cliente</th><th>Concepto</th><th className="num">Monto</th><th>Estado</th></tr></thead><tbody>{pays.map(({ c, p }) => <tr key={p.id}><td>{fmtDate(p.date)}</td><td><Link to={`/admin/clientes/${c.id}`}>{c.name}</Link></td><td>{p.concept}</td><td className="num">{fmtMoney(p.amount)}</td><td><StatusBadge s={p.status} /></td></tr>)}</tbody></table></div>
      <p className="tiny muted">Los cobros reales y la conciliación se conectarán con la pasarela de pagos.</p>
    </div>
  )
}

/* ───────────── Soporte ───────────── */
export function AdminSupport() {
  const { clients, replyTicket, closeTicket } = useStore()
  const [reply, setReply] = useState<Record<string, string>>({})
  const all = clients.flatMap(c => c.tickets.map(t => ({ c, t }))).sort((a, b) => (a.t.status === b.t.status ? b.t.date.localeCompare(a.t.date) : a.t.status === 'abierto' ? -1 : 1))
  return (
    <div className="stack">
      <PageHead title="Atención al cliente" sub={`${all.filter(x => x.t.status === 'abierto').length} solicitudes abiertas`} />
      {!all.length && <Empty title="Sin solicitudes" />}
      {all.map(({ c, t }) => (
        <div key={t.id} className="card stack-s"><div className="row between"><div><b>{t.subject}</b> <span className="small muted">· <Link to={`/admin/clientes/${c.id}`}>{c.name}</Link></span></div><StatusBadge s={t.status} /></div>
          <div className="chat">{t.messages.map((m, i) => <div key={i} className={`msg ${m.from === 'entrenador' ? 'me' : ''}`}><div className="tiny muted">{m.from === 'cliente' ? c.name : 'Tú'} · {fmtDate(m.date, false)}</div>{m.text}</div>)}</div>
          {t.status === 'abierto' && <form className="row" style={{ flexWrap: 'nowrap' }} onSubmit={e => { e.preventDefault(); if (reply[t.id]) { replyTicket(c.id, t.id, 'entrenador', reply[t.id]); setReply({ ...reply, [t.id]: '' }) } }}><input type="text" className="grow" value={reply[t.id] ?? ''} onChange={e => setReply({ ...reply, [t.id]: e.target.value })} placeholder="Responder…" aria-label="Respuesta" /><button className="btn sm primary">Enviar</button><button type="button" className="btn sm" onClick={() => closeTicket(c.id, t.id)}>Cerrar</button></form>}
        </div>))}
    </div>
  )
}

/* ───────────── Contenido ───────────── */
export function AdminContent() {
  return (
    <div className="stack">
      <PageHead title="Contenido educativo" sub="Suplementos, lesiones y tips que ve el cliente" />
      <div className="grid g3">
        <div className="card stack-s"><h3>Suplementos</h3><div className="kpi"><b>{SUPP_CATEGORIES.reduce((a, c) => a + c.items.length, 0)}</b><span>fichas (3 con borrador)</span></div></div>
        <div className="card stack-s"><h3>Lesiones</h3><div className="kpi"><b>{INJURIES.length}</b><span>entradas (contenido pendiente)</span></div></div>
        <div className="card stack-s"><h3>Tips de rendimiento</h3><div className="kpi"><b>6</b><span>tips en biblioteca</span></div></div>
      </div>
      <Alert tone="amber" title="Pendiente">Redacción y validación del contenido con referencias. La edición desde este panel se activará con la base de datos.</Alert>
    </div>
  )
}

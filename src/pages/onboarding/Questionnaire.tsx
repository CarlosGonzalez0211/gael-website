import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SECTIONS, ZONES, isAnswered, isVisible, sectionComplete, type Q } from '../../data/questionnaire'
import { EQUIPMENT_GROUPS } from '../../data/exercises'
import { SAFETY_COPY } from '../../engine/safety'
import { calcImc } from '../../engine/generator'
import { useStore } from '../../state/store'
import { Alert, PageHead, SemaforoBadge } from '../../components/ui'
import type { Answers } from '../../types'

const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const EXCLUSIVE = (id: string, v: string) => v === 'ninguno' || v === 'Ninguno' || (id === 'cafeina' && v === 'No')

function Opts({ q, value, onChange }: { q: Q; value: any; onChange: (v: any) => void }) {
  const multi = q.type === 'multi'
  const arr: string[] = multi ? (value ?? []) : []
  return (
    <div className="opts" role={multi ? 'group' : 'radiogroup'} aria-label={q.label}>
      {q.options!.map(op => {
        const on = multi ? arr.includes(op.v) : value === op.v
        return (
          <label key={op.v} className={`opt ${on ? 'on' : ''}`}>
            <input type={multi ? 'checkbox' : 'radio'} name={q.id} checked={on} onChange={() => {
              if (!multi) return onChange(op.v)
              if (EXCLUSIVE(q.id, op.v)) return onChange(on ? [] : [op.v])
              const next = on ? arr.filter(x => x !== op.v) : [...arr.filter(x => !EXCLUSIVE(q.id, x)), op.v]
              onChange(next)
            }} />
            {op.l}
          </label>
        )
      })}
    </div>
  )
}

function Measure({ q, value, onChange }: { q: Q; value?: number; onChange: (v: number | undefined) => void }) {
  const [u, setU] = useState(q.units![0].u)
  const f = q.units!.find(x => x.u === u)!.factor
  const shown = value === undefined ? '' : String(Math.round((value / f) * 100) / 100)
  return (
    <div className="row" style={{ flexWrap: 'nowrap' }}>
      <input id={q.id} type="number" inputMode="decimal" step="any" value={shown} style={{ maxWidth: 160 }} onChange={e => onChange(e.target.value === '' ? undefined : Number(e.target.value) * f)} aria-label={q.label} />
      <select value={u} onChange={e => setU(e.target.value)} style={{ maxWidth: 90 }} aria-label="Unidad">{q.units!.map(x => <option key={x.u}>{x.u}</option>)}</select>
    </div>
  )
}

function Loads({ a, onChange }: { a: Answers; onChange: (v: any) => void }) {
  const eq: string[] = a.equipo ?? []
  const c = a.cargas ?? {}
  const set = (k: string, v: any) => onChange({ ...c, [k]: v })
  const num = (k: string, label: string, unit = 'kg') => <label className="field">{label}<div className="row" style={{ flexWrap: 'nowrap' }}><input type="number" min={0} value={c[k] ?? ''} onChange={e => set(k, e.target.value === '' ? undefined : Number(e.target.value))} style={{ maxWidth: 140 }} /><span className="muted small">{unit}</span></div></label>
  const any = ['mancuernas', 'barra-olimpica', 'barra-recta', 'discos', 'kettlebells', 'bandas', 'bandas-tubulares', 'mini-bands'].some(e => eq.includes(e))
  if (!eq.length) return <p className="muted small">Primero selecciona tu equipo.</p>
  return (
    <div className="stack">
      {eq.includes('mancuernas') && <div className="card soft stack-s"><b>Mancuernas</b>
        <div className="opts">{[['fijo', 'Peso fijo'], ['ajustables', 'Ajustables']].map(([v, l]) => <label key={v} className={`opt ${c.mancuernaTipo === v ? 'on' : ''}`}><input type="radio" name="mt" checked={c.mancuernaTipo === v} onChange={() => set('mancuernaTipo', v)} />{l}</label>)}</div>
        {num('mancuernaMax', c.mancuernaTipo === 'fijo' ? 'Peso de las mancuernas (la más pesada)' : 'Peso máximo por mancuerna')}</div>}
      {(eq.includes('barra-olimpica') || eq.includes('barra-recta') || eq.includes('discos')) && <div className="card soft stack-s"><b>Barra y discos</b>{num('pesoBarra', 'Peso de la barra')}{num('discosTotal', 'Discos disponibles (kg totales)')}</div>}
      {eq.includes('kettlebells') && <div className="card soft stack-s"><b>Kettlebells</b><label className="field">Pesos disponibles<input type="text" value={c.kettlebells ?? ''} placeholder="Ej.: 8, 12, 16 kg" onChange={e => set('kettlebells', e.target.value)} /></label></div>}
      {(eq.includes('bandas') || eq.includes('bandas-tubulares') || eq.includes('mini-bands')) && <div className="card soft stack-s"><b>Bandas</b>
        <div className="opts">{['Ligera', 'Media', 'Pesada', 'Diferentes resistencias'].map(v => { const on = (c.bandas ?? []).includes(v); return <label key={v} className={`opt ${on ? 'on' : ''}`}><input type="checkbox" checked={on} onChange={() => set('bandas', on ? c.bandas.filter((x: string) => x !== v) : [...(c.bandas ?? []), v])} />{v}</label> })}</div></div>}
      {any && <div className="card soft stack-s"><b>¿Puedes ajustar la carga?</b>
        <div className="opts">{[['si', 'Sí, puedo aumentar o disminuir el peso'], ['no', 'No, solo tengo pesos fijos']].map(([v, l]) => <label key={v} className={`opt ${c.ajustable === v ? 'on' : ''}`}><input type="radio" name="aj" checked={c.ajustable === v} onChange={() => set('ajustable', v)} />{l}</label>)}</div></div>}
    </div>
  )
}

function ZoneDetails({ a, onChange }: { a: Answers; onChange: (v: any) => void }) {
  const zones: string[] = a.zonas ?? []
  const d = a.detalleZonas ?? {}
  const set = (z: string, k: string, v: any) => onChange({ ...d, [z]: { ...(d[z] ?? {}), [k]: v } })
  if (!zones.length) return <p className="muted small">Selecciona al menos una zona.</p>
  return (
    <div className="stack">{zones.map(z => {
      const x = d[z] ?? {}
      const pick = (k: string, opts: [string, string][]) => <div className="opts">{opts.map(([v, l]) => <label key={v} className={`opt ${x[k] === v ? 'on' : ''}`}><input type="radio" name={`${z}-${k}`} checked={x[k] === v} onChange={() => set(z, k, v)} />{l}</label>)}</div>
      return (
        <div key={z} className="card soft stack-s">
          <b>{z}</b>
          <div className="stack-s"><span className="small">¿Tienes un diagnóstico médico?</span>{pick('diagnostico', [['si', 'Sí'], ['no', 'No'], ['nose', 'No estoy seguro']])}</div>
          {x.diagnostico === 'si' && <label className="field">¿Cuál es el diagnóstico?<input type="text" value={x.diagnosticoTexto ?? ''} onChange={e => set(z, 'diagnosticoTexto', e.target.value)} /></label>}
          <div className="stack-s"><span className="small">¿Desde cuándo?</span>{pick('tiempo', [['menos1s', 'Menos de 1 semana'], ['1-4s', '1–4 semanas'], ['1-3m', '1–3 meses'], ['3-6m', '3–6 meses'], ['>6m', 'Más de 6 meses']])}</div>
          <label className="field">Intensidad actual: {x.intensidad ?? 0}/10<input type="range" min={0} max={10} value={x.intensidad ?? 0} onChange={e => set(z, 'intensidad', Number(e.target.value))} /></label>
          <label className="field">¿Qué movimientos o actividades lo empeoran?<textarea value={x.empeora ?? ''} onChange={e => set(z, 'empeora', e.target.value)} /></label>
          <label className="field">¿Qué puedes hacer sin dolor?<textarea value={x.sinDolor ?? ''} onChange={e => set(z, 'sinDolor', e.target.value)} /></label>
          <div className="stack-s"><span className="small">¿Cuándo aparece el dolor?</span>{pick('cuando', [['durante', 'Durante el ejercicio'], ['despues', 'Después'], ['ambos', 'Ambos'], ['variable', 'Variable']])}</div>
        </div>
      )
    })}</div>
  )
}

function Meds({ value = [], onChange }: { value?: any[]; onChange: (v: any[]) => void }) {
  const rows = value.length ? value : [{ nombre: '', dosis: '', frecuencia: '', motivo: '' }]
  const set = (i: number, k: string, v: string) => onChange(rows.map((r, j) => (i === j ? { ...r, [k]: v } : r)))
  return (
    <div className="stack">
      {rows.map((r, i) => (
        <div key={i} className="card soft grid g2">
          {([['nombre', 'Nombre del medicamento'], ['dosis', 'Dosis'], ['frecuencia', 'Frecuencia'], ['motivo', 'Motivo por el que lo usas']] as const).map(([k, l]) => <label key={k} className="field">{l}<input type="text" value={r[k]} onChange={e => set(i, k, e.target.value)} /></label>)}
          {rows.length > 1 && <button type="button" className="btn sm danger" onClick={() => onChange(rows.filter((_, j) => j !== i))}>Quitar</button>}
        </div>
      ))}
      <div><button type="button" className="btn sm" onClick={() => onChange([...rows, { nombre: '', dosis: '', frecuencia: '', motivo: '' }])}>+ Agregar medicamento</button></div>
    </div>
  )
}

function Sports({ value = [], onChange }: { value?: any[]; onChange: (v: any[]) => void }) {
  const rows = value.length ? value : [{ actividad: '', dias: [], hora: '', duracion: '', tipo: '', prioridad: '' }]
  const set = (i: number, k: string, v: any) => onChange(rows.map((r, j) => (i === j ? { ...r, [k]: v } : r)))
  return (
    <div className="stack">
      {rows.map((r, i) => (
        <div key={i} className="card soft stack-s">
          <div className="grid g2">
            <label className="field">Actividad<input type="text" value={r.actividad} placeholder="Fútbol, running, natación…" onChange={e => set(i, 'actividad', e.target.value)} /></label>
            <label className="field">Duración aproximada por sesión (min)<input type="number" value={r.duracion} onChange={e => set(i, 'duracion', e.target.value)} /></label>
            <label className="field">Horario habitual<input type="text" value={r.hora} placeholder="18:00" onChange={e => set(i, 'hora', e.target.value)} /></label>
          </div>
          <div className="stack-s"><span className="small">Días en que la realizas</span>
            <div className="opts">{DAYS.map((d, k) => { const on = (r.dias ?? []).includes(k); return <label key={d} className={`opt ${on ? 'on' : ''}`}><input type="checkbox" checked={on} onChange={() => set(i, 'dias', on ? r.dias.filter((x: number) => x !== k) : [...(r.dias ?? []), k])} />{d}</label> })}</div></div>
          <div className="stack-s"><span className="small">Tipo</span><div className="opts">{[['entrenamiento', 'Entrenamiento'], ['competencia', 'Competencia / partido'], ['ambos', 'Ambos']].map(([v, l]) => <label key={v} className={`opt ${r.tipo === v ? 'on' : ''}`}><input type="radio" name={`t${i}`} checked={r.tipo === v} onChange={() => set(i, 'tipo', v)} />{l}</label>)}</div></div>
          <div className="stack-s"><span className="small">¿Qué tan importante es para ti?</span><div className="opts">{[['recreativa', 'Recreativa'], ['importante', 'Importante'], ['alta', 'Prioridad alta / competencia']].map(([v, l]) => <label key={v} className={`opt ${r.prioridad === v ? 'on' : ''}`}><input type="radio" name={`p${i}`} checked={r.prioridad === v} onChange={() => set(i, 'prioridad', v)} />{l}</label>)}</div></div>
          {rows.length > 1 && <div><button type="button" className="btn sm danger" onClick={() => onChange(rows.filter((_, j) => j !== i))}>Quitar actividad</button></div>}
        </div>
      ))}
      <div><button type="button" className="btn sm" onClick={() => onChange([...rows, { actividad: '', dias: [], hora: '', duracion: '', tipo: '', prioridad: '' }])}>+ Agregar actividad</button></div>
    </div>
  )
}

function Field({ q, a, set }: { q: Q; a: Answers; set: (id: string, v: any) => void }) {
  const v = a[q.id]
  const body = (() => {
    switch (q.type) {
      case 'text': return <input id={q.id} type="text" value={v ?? ''} placeholder={q.placeholder} onChange={e => set(q.id, e.target.value)} />
      case 'number': return <input id={q.id} type="number" inputMode="decimal" min={q.min} max={q.max} value={v ?? ''} style={{ maxWidth: 160 }} onChange={e => set(q.id, e.target.value === '' ? undefined : Number(e.target.value))} />
      case 'textarea': return <textarea id={q.id} value={v ?? ''} onChange={e => set(q.id, e.target.value)} />
      case 'measure': return <Measure q={q} value={v} onChange={x => set(q.id, x)} />
      case 'imc': { const imc = calcImc(a.pesoKg, a.estaturaCm); return <div className="row"><b style={{ fontSize: 22 }}>{imc ?? '—'}</b><span className="muted small">{imc ? 'Calculado automáticamente: peso (kg) / estatura (m)²' : 'Se calculará con tu peso y estatura.'}</span></div> }
      case 'single': case 'multi': return <Opts q={q} value={v} onChange={x => set(q.id, x)} />
      case 'scale': return (
        <div className="stack-s">
          <div className="scale scale-h tiny muted"><span /><span>Nada</span><span>Básico</span><span>Bueno</span><span>Muy bueno</span></div>
          {q.options!.map(op => <div key={op.v} className="scale"><span>{op.l}</span>{[1, 2, 3, 4].map(n => <label key={n} className={`opt ${v?.[op.v] === n ? 'on' : ''}`} style={{ justifyContent: 'center', padding: 6 }}><input type="radio" name={`${q.id}-${op.v}`} checked={v?.[op.v] === n} onChange={() => set(q.id, { ...(v ?? {}), [op.v]: n })} />{n}</label>)}</div>)}
        </div>)
      case 'equipment': return (
        <div className="stack">{EQUIPMENT_GROUPS.map(g => (
          <div key={g.title} className="stack-s"><b className="small">{g.title}</b>
            <div className="opts">{g.items.map(it => { const on = (v ?? []).includes(it.id); return <label key={it.id} className={`opt ${on ? 'on' : ''}`}><input type="checkbox" checked={on} onChange={() => set(q.id, on ? v.filter((x: string) => x !== it.id) : [...(v ?? []), it.id])} />{it.label}</label> })}</div></div>))}</div>)
      case 'loads': return <Loads a={a} onChange={x => set(q.id, x)} />
      case 'zones': return <div className="opts">{ZONES.map(z => { const on = (v ?? []).includes(z); return <label key={z} className={`opt ${on ? 'on' : ''}`}><input type="checkbox" checked={on} onChange={() => set(q.id, on ? v.filter((x: string) => x !== z) : [...(v ?? []), z])} />{z}</label> })}</div>
      case 'zoneDetails': return <ZoneDetails a={a} onChange={x => set(q.id, x)} />
      case 'meds': return <Meds value={v} onChange={x => set(q.id, x)} />
      case 'sports': return <Sports value={v} onChange={x => set(q.id, x)} />
    }
  })()
  return (
    <div className="q">
      <label className="lbl" htmlFor={['text', 'number', 'textarea', 'measure'].includes(q.type) ? q.id : undefined}>{q.label}{q.optional && <span className="muted small"> (opcional)</span>}</label>
      {q.help && <span className="small muted">{q.help}</span>}
      {body}
    </div>
  )
}

export function Questionnaire() {
  const { me, submitQuestionnaire } = useStore()
  const nav = useNavigate()
  const key = `gael-q-${me?.id}`
  const [a, setA] = useState<Answers>(() => {
    try { const raw = localStorage.getItem(key); if (raw) return JSON.parse(raw) } catch { /* ignore */ }
    return { ...(me?.answers ?? {}), nombre: me?.answers?.nombre ?? me?.name ?? '' }
  })
  const [i, setI] = useState(0)
  const [consent, setConsent] = useState(false)
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(a)) } catch { /* ignore */ } }, [a, key])
  const sec = SECTIONS[i]
  const set = (id: string, v: any) => setA(p => ({ ...p, [id]: v }))
  const visible = useMemo(() => sec.questions.filter(q => isVisible(q, a)), [sec, a])
  const ok = sectionComplete(sec, a)
  const done = SECTIONS.map(s => sectionComplete(s, a))
  const allDone = done.every(Boolean)
  if (!me) return null
  if (me.plan === 'free') return <Alert tone="blue" title="El cuestionario es parte de los planes Plus y Premium">Con tu cuenta gratuita puedes explorar contenidos y la rutina de muestra. <Link to="/app/suscripcion">Ver planes</Link></Alert>
  const missing = visible.filter(q => !isAnswered(q, a)).map(q => q.label)
  return (
    <div className="stack">
      <PageHead title="Cuéntanos sobre ti" sub="Esta información es el cerebro de tu programa. Puedes salir y retomarla después: se guarda automáticamente." />
      <div className="progressbar" aria-label="Avance"><i style={{ width: `${(done.filter(Boolean).length / SECTIONS.length) * 100}%` }} /></div>
      <div className="stepper">{SECTIONS.map((s, k) => <button key={s.id} className={`${k === i ? 'on' : ''} ${done[k] && k !== i ? 'done' : ''}`} onClick={() => setI(k)}>{k + 1}. {s.title}</button>)}</div>
      <div className="card">
        <h3>{sec.title}</h3><p className="muted small">{sec.intro}</p>
        {visible.map(q => <Field key={q.id} q={q} a={a} set={set} />)}
      </div>
      {!ok && <p className="small muted">Falta responder: {missing.slice(0, 3).join(' · ')}{missing.length > 3 ? ` y ${missing.length - 3} más` : ''}</p>}
      {i === SECTIONS.length - 1 && <label className="row small" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /><span>Autorizo el tratamiento de mis datos de salud para elaborar mi programa de entrenamiento. <Link to="/privacidad">Aviso de privacidad</Link>.</span></label>}
      <div className="row between">
        <button className="btn" disabled={i === 0} onClick={() => { setI(i - 1); window.scrollTo(0, 0) }}>Anterior</button>
        {i < SECTIONS.length - 1
          ? <button className="btn primary" disabled={!ok} onClick={() => { setI(i + 1); window.scrollTo(0, 0) }}>Siguiente</button>
          : <button className="btn primary lg" disabled={!allDone || !consent} onClick={() => { submitQuestionnaire(me.id, a); try { localStorage.removeItem(key) } catch { /* ignore */ } nav('/app/resultado') }}>Generar mi plan</button>}
      </div>
    </div>
  )
}

export function QuestionnaireResult() {
  const { me } = useStore()
  if (!me?.safety) return <Alert tone="blue" title="Aún no has enviado tu cuestionario"><Link to="/app/cuestionario">Completar cuestionario</Link></Alert>
  const s = me.safety.semaforo
  const copy = SAFETY_COPY[s]
  const tone = s === 'verde' ? 'green' : s === 'naranja' ? 'amber' : 'red'
  return (
    <div className="stack" style={{ maxWidth: 760 }}>
      <PageHead title="Resultado de tu cribado de seguridad" actions={<SemaforoBadge s={s} />} />
      <Alert tone={tone} title={`${copy.title}`}>
        <div className="stack-s">{copy.body.map(p => <p key={p}>{p}</p>)}<p><b>Importante:</b> {copy.important}</p></div>
      </Alert>
      {s !== 'rojo' ? (
        <div className="card stack-s">
          <h3>¿Qué sigue?</h3>
          <p className="muted">Tu rutina fue preparada y está en revisión. Tu entrenador la aprobará antes de que aparezca en tu panel; te avisaremos cuando esté lista.</p>
          <div><Link className="btn primary" to="/app">Ir a mi panel</Link></div>
        </div>
      ) : (
        <div className="card stack-s">
          <h3>Estado: pendiente de valoración</h3>
          <p className="muted">Tu entrenador recibió una alerta y revisará tu caso. Puede autorizarte a continuar, pedirte información adicional (por ejemplo, el diagnóstico y las restricciones indicadas por tu médico) o preparar un programa restringido.</p>
          {me.infoRequest && <Alert tone="amber" title="Tu entrenador solicita información">{me.infoRequest}</Alert>}
          <div className="row"><Link className="btn primary" to="/app/soporte">Contactar a mi entrenador</Link><Link className="btn" to="/app">Ir a mi panel</Link></div>
        </div>
      )}
    </div>
  )
}

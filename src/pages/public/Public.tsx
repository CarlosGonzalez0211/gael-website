import { useMemo, useState } from 'react'
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { BRAND, COMPARISON, FAQ, PLANS, STEPS, TIPS } from '../../data/content'
import { SAMPLE_ANSWERS } from '../../data/seed'
import { evaluateSafety } from '../../engine/safety'
import { generateRoutine, getExercise } from '../../engine/generator'
import { Section } from '../../components/Layouts'
import { Alert, fmtMoney } from '../../components/ui'
import { SessionCard } from '../../components/Exercise'
import { useStore } from '../../state/store'
import type { Plan } from '../../types'

function PlanCards({ cta = true }: { cta?: boolean }) {
  return (
    <div className="grid g3">
      {PLANS.map(p => (
        <div key={p.id} className={`card plan ${p.highlight ? 'hl' : ''}`}>
          <div className="row between"><h3>{p.name}</h3>{p.highlight && <span className="badge blue">Más elegido</span>}</div>
          <p className="muted small">{p.tagline}</p>
          <div><span className="price">{p.price === 0 ? '$0' : fmtMoney(p.price)}</span> <span className="muted small">{p.period}</span></div>
          <div className="small"><b>Seguimiento:</b> {p.followUp}</div>
          <ul>{p.features.map(f => <li key={f}>{f}</li>)}</ul>
          {cta && <Link to={`/registro?plan=${p.id}`} className={`btn ${p.highlight ? 'primary' : ''}`} style={{ marginTop: 'auto' }}>{p.id === 'free' ? 'Crear cuenta gratis' : `Contratar ${p.name}`}</Link>}
        </div>
      ))}
    </div>
  )
}

export function Home() {
  const sample = useSample()
  const s = sample.sessions[0]
  return (
    <>
      <div className="hero">
        <div className="container grid g2" style={{ alignItems: 'center', gap: 40 }}>
          <div className="stack">
            <span className="badge" style={{ background: 'rgba(255,255,255,.14)', color: '#fff', alignSelf: 'flex-start' }}>Entrenamiento personalizado · revisado por tu entrenador</span>
            <h1>Un entrenamiento hecho para ti, no para todos.</h1>
            <p>Cuéntanos tu objetivo, tu experiencia, tu tiempo y tu equipo. Preparamos tu rutina y tu entrenador la revisa antes de que empieces.</p>
            <div className="row">
              <Link to="/registro" className="btn primary lg">Empieza ahora</Link>
              <Link to="/login" className="btn lg">Ya tengo cuenta</Link>
            </div>
          </div>
          <div className="hero-card stack-s" aria-label="Ejemplo de sesión">
            <div className="tiny" style={{ opacity: .8, textTransform: 'uppercase', letterSpacing: '.06em' }}>Ejemplo · {s.name}</div>
            {s.exercises.slice(0, 5).map(pe => <div className="ex" key={pe.exerciseId}><span>{getExercise(pe.exerciseId)?.name}</span><span style={{ fontVariantNumeric: 'tabular-nums' }}>{pe.sets} × {pe.reps}</span></div>)}
          </div>
        </div>
      </div>
      <Section id="como">
        <div className="stack-l">
          <div className="stack-s"><h2>Cómo funciona</h2><p className="muted">Cuatro pasos, de la cuenta a tu primera sesión.</p></div>
          <div className="grid g4">{STEPS.map((s, i) => <div key={s.t} className="card stack-s"><div className="step-n">{i + 1}</div><h3>{s.t}</h3><p className="muted small">{s.d}</p></div>)}</div>
        </div>
      </Section>
      <Section alt>
        <div className="stack-l">
          <div className="stack-s"><h2>Elige tu plan</h2><p className="muted">Empieza gratis y mejora cuando lo necesites.</p></div>
          <PlanCards />
          <p className="small"><Link to="/planes">Comparar planes en detalle →</Link></p>
        </div>
      </Section>
      <Section>
        <div className="grid g2" style={{ alignItems: 'center' }}>
          <div className="stack">
            <h2>Seguridad primero</h2>
            <p className="muted">Antes de generar cualquier programa, un cribado de salud revisa síntomas, lesiones, condiciones y medicación. Si algo requiere valoración profesional, no te damos una rutina automática: tu entrenador lo revisa contigo.</p>
            <div><Link to="/faq" className="btn">Preguntas frecuentes</Link></div>
          </div>
          <div className="stack-s">
            <Alert tone="green" title="Verde">Sin señales de alarma: tu programa se genera con normalidad.</Alert>
            <Alert tone="amber" title="Naranja">Hay precauciones: el programa se adapta y el entrenador lo revisa.</Alert>
            <Alert tone="red" title="Rojo">Se requiere valoración profesional antes de empezar.</Alert>
          </div>
        </div>
      </Section>
    </>
  )
}

export function HowItWorks() {
  return (
    <Section>
      <div className="stack-l">
        <div className="stack-s"><h1 style={{ fontSize: '2.2rem' }}>Cómo funciona</h1><p className="muted">De tu cuestionario a tu rutina revisada.</p></div>
        <div className="grid g2">{STEPS.map((s, i) => <div key={s.t} className="card stack-s"><div className="step-n">{i + 1}</div><h3>{s.t}</h3><p className="muted">{s.d}</p></div>)}</div>
        <div className="card soft stack-s">
          <h3>Un sistema adaptativo</h3>
          <p className="muted">Tu rutina no se renueva a fecha fija. Se ajusta según tu progreso, rendimiento, objetivos, disponibilidad y necesidades. Con evaluaciones periódicas decidimos si mantener, modificar o sustituir partes de tu programa.</p>
        </div>
        <div><Link to="/registro" className="btn primary lg">Crear mi cuenta</Link></div>
      </div>
    </Section>
  )
}

export function Plans() {
  return (
    <Section>
      <div className="stack-l">
        <div className="stack-s"><h1 style={{ fontSize: '2.2rem' }}>Planes y servicios</h1><p className="muted">Identifica el que se adapta a tus necesidades.</p></div>
        <PlanCards />
        <div className="stack-s">
          <h3>Comparativa</h3>
          <div className="table-wrap"><table>
            <thead><tr><th>Característica</th><th>Free</th><th>Plus</th><th>Premium</th></tr></thead>
            <tbody>{COMPARISON.map(r => <tr key={r[0]}>{r.map((c, i) => <td key={i} style={i === 0 ? { fontWeight: 500 } : undefined}>{c}</td>)}</tr>)}</tbody>
          </table></div>
          <p className="tiny muted">Precios en MXN. Pago simulado en este prototipo.</p>
        </div>
      </div>
    </Section>
  )
}

function useSample() {
  return useMemo(() => generateRoutine(SAMPLE_ANSWERS, evaluateSafety(SAMPLE_ANSWERS)), [])
}

export function SampleRoutine() {
  const r = useSample()
  return (
    <Section>
      <div className="stack-l">
        <div className="stack-s">
          <h1 style={{ fontSize: '2.2rem' }}>Rutina de muestra</h1>
          <p className="muted">Así se ve una rutina dentro de la plataforma: ejercicios, series, repeticiones, intensidad y descansos. Toca un ejercicio para ver su demostración.</p>
        </div>
        <Alert tone="blue" title={r.name}>Ejemplo para un perfil intermedio · {r.intensity} · {r.sessions.length} sesiones por semana. Tu rutina real se genera con tus respuestas.</Alert>
        <div className="grid g2">{r.sessions.slice(0, 2).map(s => <SessionCard key={s.name} s={s} />)}</div>
        <div><Link to="/registro" className="btn primary lg">Quiero la mía</Link></div>
      </div>
    </Section>
  )
}

export function About() {
  return (
    <Section>
      <div className="stack-l">
        <div className="stack-s"><h1 style={{ fontSize: '2.2rem' }}>Sobre nosotros</h1><p className="muted max">{BRAND} ofrece una experiencia accesible y organizada en la que cada persona cuenta con un programa adaptado a sus características, objetivos y posibilidades.</p></div>
        <div className="grid g3">
          <div className="card stack-s"><h3>Tu entrenador</h3><p className="muted small">Presentación, trayectoria y metodología. <i>Contenido por completar.</i></p></div>
          <div className="card stack-s"><h3>Diplomas y certificaciones</h3><p className="muted small">Formación y certificaciones del entrenador. <i>Contenido por completar.</i></p></div>
          <div className="card stack-s"><h3>Con quién trabajamos</h3><p className="muted small">Colaboradores y profesionales de apoyo. <i>Contenido por completar.</i></p></div>
        </div>
        <div className="card soft stack-s"><h3>Redes sociales</h3><p className="muted small">Los enlaces se agregarán cuando estén definidos.</p></div>
      </div>
    </Section>
  )
}

export function FaqPage() {
  return (
    <Section>
      <div className="stack-l" style={{ maxWidth: 780 }}>
        <div className="stack-s"><h1 style={{ fontSize: '2.2rem' }}>Preguntas frecuentes</h1><p className="muted">Resolvemos las dudas más comunes antes de que te registres.</p></div>
        <div className="stack-s">{FAQ.map(f => <details className="faq" key={f.q}><summary>{f.q}</summary><div className="ans">{f.a}</div></details>)}</div>
        <div className="card soft row between"><span>¿Otra duda? Los clientes registrados pueden abrir una solicitud de soporte desde su panel.</span><Link to="/registro" className="btn sm primary">Crear cuenta</Link></div>
      </div>
    </Section>
  )
}

export function PublicTips() {
  return (
    <Section>
      <div className="stack-l">
        <div className="stack-s"><h1 style={{ fontSize: '2.2rem' }}>Consejos generales de entrenamiento</h1></div>
        <div className="grid g3">{TIPS.map(t => <div key={t.t} className="card stack-s"><h3>{t.t}</h3><p className="muted small">{t.d}</p></div>)}</div>
      </div>
    </Section>
  )
}

export function Legal({ kind }: { kind: 'privacidad' | 'terminos' }) {
  return (
    <Section>
      <div className="stack" style={{ maxWidth: 720 }}>
        <h1 style={{ fontSize: '2.2rem' }}>{kind === 'privacidad' ? 'Aviso de privacidad' : 'Términos y condiciones'}</h1>
        <Alert tone="amber" title="Texto pendiente">Este documento debe redactarlo o revisarlo asesoría legal antes del lanzamiento, en especial el tratamiento de datos de salud (datos personales sensibles) y los derechos ARCO.</Alert>
      </div>
    </Section>
  )
}

export function Login() {
  const { loginWithEmail, login, clients } = useStore()
  const nav = useNavigate(); const loc = useLocation()
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState('')
  const from = (loc.state as any)?.from as string | undefined
  return (
    <Section>
      <div className="grid g2" style={{ gap: 32, alignItems: 'start' }}>
        <form className="card stack" onSubmit={e => { e.preventDefault(); if (loginWithEmail(email)) nav(from?.startsWith('/app') ? from : '/app'); else setErr('No encontramos una cuenta con ese correo.') }}>
          <h2>Iniciar sesión</h2>
          <label className="field">Correo<input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
          <label className="field">Contraseña<input id="pw" type="password" value={pw} onChange={e => setPw(e.target.value)} autoComplete="current-password" /></label>
          {err && <div className="err">{err}</div>}
          <button className="btn primary" type="submit">Entrar</button>
          <p className="small muted">¿No tienes cuenta? <Link to="/registro">Regístrate</Link> · <a href="#recuperar" onClick={e => { e.preventDefault(); setErr('La recuperación de contraseña se activará con el backend.') }}>Olvidé mi contraseña</a></p>
          <p className="tiny muted">En este prototipo la contraseña no se valida: aún no hay base de datos ni autenticación.</p>
        </form>
        <div className="card soft stack">
          <h3>Entrar como demostración</h3>
          <p className="small muted">Explora cada panel con datos de ejemplo.</p>
          <div className="stack-s">
            <button className="btn" onClick={() => { login('admin'); nav('/admin') }}>Entrenador (administrador)</button>
            {clients.slice(0, 7).map(c => <button key={c.id} className="btn" onClick={() => { login('cliente', c.id); nav('/app') }}>Cliente: {c.name} <span className="badge">{c.plan}</span></button>)}
          </div>
        </div>
      </div>
    </Section>
  )
}

export function Register() {
  const [sp] = useSearchParams()
  const { register } = useStore(); const nav = useNavigate()
  const [plan, setPlan] = useState<Plan>((['free', 'plus', 'premium'].includes(sp.get('plan') ?? '') ? sp.get('plan') : 'free') as Plan)
  const [f, setF] = useState({ name: '', email: '', pw: '', terms: false, health: false })
  const paid = plan !== 'free'
  const valid = f.name && f.email.includes('@') && f.pw.length >= 8 && f.terms && (!paid || f.health)
  return (
    <Section>
      <form className="card stack" style={{ maxWidth: 560, margin: '0 auto' }} onSubmit={e => { e.preventDefault(); register(f.name, f.email, plan); nav(paid ? '/app/cuestionario' : '/app') }}>
        <h2>Crea tu cuenta</h2>
        <label className="field">Nombre completo<input id="name" type="text" required value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>
        <label className="field">Correo<input id="email" type="email" required value={f.email} onChange={e => setF({ ...f, email: e.target.value })} autoComplete="email" /></label>
        <label className="field">Contraseña (mínimo 8 caracteres)<input id="pw" type="password" required minLength={8} value={f.pw} onChange={e => setF({ ...f, pw: e.target.value })} autoComplete="new-password" /></label>
        <div className="stack-s"><span style={{ fontWeight: 500, fontSize: 14 }}>Plan</span>
          <div className="opts">{PLANS.map(p => <label key={p.id} className={`opt ${plan === p.id ? 'on' : ''}`}><input type="radio" name="plan" checked={plan === p.id} onChange={() => setPlan(p.id)} />{p.name} · {p.price ? fmtMoney(p.price) + '/mes' : '$0'}</label>)}</div>
        </div>
        <label className="row small" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}><input type="checkbox" checked={f.terms} onChange={e => setF({ ...f, terms: e.target.checked })} /><span>Acepto los <Link to="/terminos">términos</Link> y el <Link to="/privacidad">aviso de privacidad</Link>.</span></label>
        {paid && <label className="row small" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}><input type="checkbox" checked={f.health} onChange={e => setF({ ...f, health: e.target.checked })} /><span>Autorizo el tratamiento de mis datos de salud para elaborar mi programa de entrenamiento.</span></label>}
        {paid && <Alert tone="blue">El cobro se simula en este prototipo. La pasarela de pagos se conectará más adelante.</Alert>}
        <button className="btn primary" disabled={!valid}>{paid ? 'Crear cuenta y continuar' : 'Crear cuenta gratis'}</button>
        <p className="small muted">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </form>
    </Section>
  )
}

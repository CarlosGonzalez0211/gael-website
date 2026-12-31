import { useMemo, useState } from 'react'
import { Link, useNavigate, useLocation, useSearchParams, Navigate } from 'react-router-dom'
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
  const { session, signIn, requestReset, authError } = useStore()
  const loc = useLocation()
  const [email, setEmail] = useState(''); const [pw, setPw] = useState('')
  const [msg, setMsg] = useState<{ ok?: boolean; text: string }>({ text: '' }); const [busy, setBusy] = useState(false)
  const from = (loc.state as any)?.from as string | undefined
  if (session) {
    const home = session.role === 'admin' ? '/admin' : '/app'
    return <Navigate to={from?.startsWith(home) ? from : home} replace />
  }
  return (
    <Section>
      <form className="card stack" style={{ maxWidth: 460, margin: '0 auto' }} onSubmit={async e => { e.preventDefault(); setBusy(true); setMsg({ text: await signIn(email, pw) }); setBusy(false) }}>
        <h2>Iniciar sesión</h2>
        <label className="field">Correo<input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
        <label className="field">Contraseña<input id="pw" type="password" required value={pw} onChange={e => setPw(e.target.value)} autoComplete="current-password" /></label>
        {(msg.text || authError) && (msg.ok ? <Alert tone="blue">{msg.text}</Alert> : <div className="err">{msg.text || authError}</div>)}
        <button className="btn primary" type="submit" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
        <p className="small muted">¿No tienes cuenta? <Link to="/registro">Regístrate</Link> · <a href="#recuperar" onClick={async e => {
          e.preventDefault()
          if (!email.includes('@')) return setMsg({ text: 'Escribe tu correo arriba y vuelve a tocar "Olvidé mi contraseña".' })
          const err = await requestReset(email)
          setMsg(err ? { text: err } : { ok: true, text: 'Si hay una cuenta con ese correo, te llegará un enlace para cambiar la contraseña.' })
        }}>Olvidé mi contraseña</a></p>
      </form>
    </Section>
  )
}

export function NewPassword() {
  const { session, ready, updatePassword } = useStore()
  const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [done, setDone] = useState(false)
  return (
    <Section>
      <div className="card stack" style={{ maxWidth: 460, margin: '0 auto' }}>
        <h2>Nueva contraseña</h2>
        {!ready ? <p className="muted">Cargando…</p> : !session ? <p>El enlace venció o no es válido. <Link to="/login">Pide uno nuevo</Link>.</p>
          : done ? <p>Contraseña actualizada. <Link to={session.role === 'admin' ? '/admin' : '/app'}>Ir a mi panel</Link></p> : (
            <form className="stack" onSubmit={async e => { e.preventDefault(); const x = await updatePassword(pw); setErr(x); setDone(!x) }}>
              <label className="field">Contraseña (mínimo 8 caracteres)<input id="pw" type="password" required minLength={8} value={pw} onChange={e => setPw(e.target.value)} autoComplete="new-password" /></label>
              {err && <div className="err">{err}</div>}
              <button className="btn primary">Guardar contraseña</button>
            </form>)}
      </div>
    </Section>
  )
}

export function Register() {
  const [sp] = useSearchParams()
  const { session, signUp } = useStore()
  const wanted = PLANS.find(p => p.id === sp.get('plan') && p.price > 0)
  const [f, setF] = useState({ name: '', email: '', pw: '', terms: false })
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [sent, setSent] = useState(false)
  const valid = f.name.trim() && f.email.includes('@') && f.pw.length >= 8 && f.terms
  if (session) return <Navigate to={session.role === 'admin' ? '/admin' : '/app'} replace />
  if (sent) return <Section><div className="card stack" style={{ maxWidth: 560, margin: '0 auto' }}><h2>Revisa tu correo</h2><p>Enviamos un enlace de confirmación a <b>{f.email}</b>. Ábrelo y después <Link to="/login">inicia sesión</Link>.</p></div></Section>
  return (
    <Section>
      <form className="card stack" style={{ maxWidth: 560, margin: '0 auto' }} onSubmit={async e => {
        e.preventDefault(); setBusy(true)
        const x = await signUp(f.name.trim(), f.email, f.pw)
        setBusy(false); setSent(x === 'confirmar'); setErr(x === 'confirmar' ? '' : x)
      }}>
        <h2>Crea tu cuenta</h2>
        <label className="field">Nombre completo<input id="name" type="text" required value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>
        <label className="field">Correo<input id="email" type="email" required value={f.email} onChange={e => setF({ ...f, email: e.target.value })} autoComplete="email" /></label>
        <label className="field">Contraseña (mínimo 8 caracteres)<input id="pw" type="password" required minLength={8} value={f.pw} onChange={e => setF({ ...f, pw: e.target.value })} autoComplete="new-password" /></label>
        {wanted && <Alert tone="blue">El cobro en línea todavía no está activo. Tu cuenta empieza en el plan gratuito y tu entrenador activa el plan {wanted.name}.</Alert>}
        <label className="row small" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}><input type="checkbox" checked={f.terms} onChange={e => setF({ ...f, terms: e.target.checked })} /><span>Acepto los <Link to="/terminos">términos</Link> y el <Link to="/privacidad">aviso de privacidad</Link>.</span></label>
        {err && <div className="err">{err}</div>}
        <button className="btn primary" disabled={!valid || busy}>{busy ? 'Creando…' : 'Crear cuenta'}</button>
        <p className="small muted">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </form>
    </Section>
  )
}

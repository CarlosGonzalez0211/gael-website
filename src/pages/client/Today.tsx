import { CaretRight, Check, Flame, Minus, Plus, Trash } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { useShell } from '../../components/AppShell'
import type { NavItem } from '../../components/Layouts'
import { Alert, PageHead, PlanBadge, fmtDate } from '../../components/ui'
import { DAY_NAMES } from '../../engine/generator'
import { dayKey, streak, useDaily } from '../../state/daily'
import { useStore } from '../../state/store'
import type { Client } from '../../types'

const todayIdx = () => (new Date().getDay() + 6) % 7
const fmtInt = (n: number) => n.toLocaleString('es-MX')

/* ───────────── Hoy ───────────── */
export function Today() {
  const s = useStore(); const me = s.me!
  const { all } = useDaily(me.id)
  const days = streak(me, all)
  const unread = me.notices.filter(n => !n.read)
  const last = me.measures.at(-1)
  return (
    <div className="today">
      <header className="today-head">
        <div>
          <p className="small muted">{new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1>Hola, {me.name.split(' ')[0]}</h1>
        </div>
        {days > 0 && <p className="streak"><Flame size={22} weight="fill" aria-hidden /><b>{days}</b> {days === 1 ? 'día' : 'días'}<span className="sr-only"> de racha</span></p>}
      </header>

      <Week me={me} />
      <WorkoutCard me={me} />

      {unread.length > 0 && (
        <Alert tone="blue" title={unread.length === 1 ? 'Tienes un aviso' : `Tienes ${unread.length} avisos`}>
          <div className="stack-s">
            {unread.map(n => <div key={n.id}>{n.text} <span className="tiny muted">{n.from === 'entrenador' ? 'Tu entrenador' : 'Plataforma'}, {fmtDate(n.date, false)}</span></div>)}
            <div><button className="btn sm" onClick={() => s.markRead(me.id)}>Marcar como leído</button></div>
          </div>
        </Alert>
      )}

      <div className="today-pair">
        <FoodCard me={me} />
        <WaterCard me={me} />
      </div>

      {last && me.plan !== 'free' && (
        <Link to="/app/progreso" className="card line-link"><span>Peso actual</span><b>{last.weightKg} kg</b><CaretRight size={16} aria-hidden /></Link>
      )}
    </div>
  )
}

/** Semana en curso (lunes a domingo): días de entrenamiento, completados y hoy. */
function Week({ me }: { me: Client }) {
  const t = todayIdx()
  const doneDays = new Set(me.logs.filter(l => l.completed).map(l => dayKey(l.date)))
  return (
    <ol className="weekline" aria-label="Tu semana">
      {DAY_NAMES.map((name, i) => {
        const d = new Date(); d.setDate(d.getDate() + i - t)
        const done = doneDays.has(dayKey(d))
        const planned = !!me.routine?.sessions.some(x => x.day === i)
        return (
          <li key={name} className={`${i === t ? 'now' : ''} ${done ? 'done' : planned ? 'planned' : ''}`} aria-current={i === t ? 'date' : undefined}>
            <span aria-hidden>{name.slice(0, 1)}</span>
            <i aria-hidden>{done ? <Check size={16} weight="bold" /> : d.getDate()}</i>
            <span className="sr-only">{name}: {done ? 'entrenamiento completado' : planned ? 'día de entrenamiento' : 'sin entrenamiento'}</span>
          </li>
        )
      })}
    </ol>
  )
}

function WorkoutCard({ me }: { me: Client }) {
  const r = me.routine; const t = todayIdx()
  const card = (title: string, text: string, to?: string, cta?: string) => (
    <section className="workout">
      <p className="small">Entrenamiento de hoy</p>
      <h2>{title}</h2>
      <p>{text}</p>
      {to && <Link to={to} className="btn lg">{cta}</Link>}
    </section>
  )
  if (me.plan === 'free') return card('Activa tu rutina', 'Con Plus o Premium recibes una rutina hecha para ti y revisada por tu entrenador.', '/app/suscripcion', 'Ver planes')
  if (me.status === 'vencido') return card('Tu suscripción venció', 'Renueva para recuperar tu rutina y tu seguimiento.', '/app/suscripcion', 'Ver opciones')
  if (!me.answers) return card('Falta tu cuestionario', 'Con tus respuestas preparamos tu rutina.', '/app/cuestionario', 'Llenar cuestionario')
  if (!r) return me.safety?.semaforo === 'rojo'
    ? card('Estamos revisando tu caso', 'Tu entrenador lo está valorando. Te avisaremos aquí.', '/app/resultado', 'Ver detalle')
    : card('Tu rutina está en camino', 'Tu entrenador está revisando la propuesta. Te avisaremos aquí cuando esté lista.')

  const doneToday = me.logs.find(l => l.completed && dayKey(l.date) === dayKey())
  if (doneToday) return card('Listo por hoy', `Completaste ${doneToday.sessionName}. Buen trabajo.`, '/app/entrenamiento', 'Ver mi rutina')
  const session = r.sessions.find(x => x.day === t)
  if (session) {
    const started = me.logs.some(l => !l.completed && l.sessionName === session.name)
    return card(session.name, `${session.muscles.join(', ')}. ${session.exercises.length} ejercicios.`, `/app/entrenamiento/${r.sessions.indexOf(session)}`, started ? 'Continuar' : 'Empezar')
  }
  const next = [...r.sessions].sort((a, b) => ((a.day - t + 7) % 7) - ((b.day - t + 7) % 7))[0]
  return card('Día de descanso', next ? `Sigue ${next.name}, el ${DAY_NAMES[next.day].toLowerCase()}.` : 'Recuperarte también es parte del programa.', '/app/entrenamiento', 'Ver mi rutina')
}

function Macros({ me }: { me: Client }) {
  const { totals } = useDaily(me.id)
  return (
    <>
      <p className="big"><b>{fmtInt(totals.kcal)}</b> kcal</p>
      <dl className="macros">
        <div><dt>Proteína</dt><dd>{totals.protein} g</dd></div>
        <div><dt>Carbos</dt><dd>{totals.carbs} g</dd></div>
        <div><dt>Grasas</dt><dd>{totals.fat} g</dd></div>
      </dl>
    </>
  )
}

function FoodCard({ me }: { me: Client }) {
  const { openAdd } = useShell()
  return (
    <section className="card stack">
      <div className="row between"><h3>Comida de hoy</h3><Link to="/app/nutricion" className="small">Ver todo</Link></div>
      <Macros me={me} />
      <button className="btn" onClick={() => openAdd('food')}><Plus size={16} aria-hidden /> Registrar comida</button>
    </section>
  )
}

function WaterCard({ me }: { me: Client }) {
  const { today, addWater } = useDaily(me.id)
  return (
    <section className="card water">
      <div><h3>Agua</h3><p className="big" aria-live="polite"><b>{(today.waterMl / 1000).toLocaleString('es-MX', { maximumFractionDigits: 2 })}</b> L</p></div>
      <div className="row">
        <button className="icon-btn" aria-label="Quitar 250 ml" disabled={!today.waterMl} onClick={() => addWater(-250)}><Minus size={20} aria-hidden /></button>
        <button className="icon-btn solid" aria-label="Agregar 250 ml" onClick={() => addWater(250)}><Plus size={20} aria-hidden /></button>
      </div>
    </section>
  )
}

/* ───────────── Nutrición (registro básico del día) ───────────── */
export function Nutrition() {
  const me = useStore().me!
  const { today, removeFood } = useDaily(me.id)
  const { openAdd } = useShell()
  return (
    <div className="today">
      <header className="today-head"><h1>Nutrición</h1></header>
      <section className="card stack"><h3>Total de hoy</h3><Macros me={me} /></section>
      <section className="card stack">
        <h3>Lo que comiste</h3>
        {today.foods.length ? (
          <div className="list">
            {today.foods.map(f => (
              <div key={f.id} className="food">
                <div className="grow"><b>{f.name}</b><p className="small muted">P {f.protein} g, C {f.carbs} g, G {f.fat} g</p></div>
                <span>{fmtInt(f.kcal)} kcal</span>
                <button className="icon-btn" aria-label={`Borrar ${f.name}`} onClick={() => removeFood(f.id)}><Trash size={18} aria-hidden /></button>
              </div>
            ))}
          </div>
        ) : <p className="muted">Aún no registras nada hoy.</p>}
        <button className="btn primary lg" onClick={() => openAdd('food')}><Plus size={18} aria-hidden /> Registrar comida</button>
      </section>
      <WaterCard me={me} />
    </div>
  )
}

/* ───────────── Menú de perfil: todo lo que no está en la barra inferior ───────────── */
export function MorePage({ items }: { items: NavItem[] }) {
  const { me, logout } = useStore()
  const inTabs = ['/app', '/app/entrenamiento', '/app/nutricion', '/app/progreso']
  return (
    <div className="stack">
      <PageHead title={me!.name} sub={me!.email} actions={<PlanBadge p={me!.plan} />} />
      <nav className="card menu-list" aria-label="Más secciones">
        {items.filter(i => !inTabs.includes(i.to)).map(i => <Link key={i.to} to={i.to}>{i.icon}<span>{i.label}</span><CaretRight size={16} aria-hidden /></Link>)}
      </nav>
      <a href="/" className="btn">Ver sitio público</a>
      <button className="btn" onClick={logout}>Cerrar sesión</button>
    </div>
  )
}

import { Barbell, CaretRight, ChartLineUp, Drop, ForkKnife, House, Plus, Scales, X } from '@phosphor-icons/react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, NavLink, useOutletContext } from 'react-router-dom'
import { useDaily } from '../state/daily'
import { useStore } from '../state/store'
import type { Client } from '../types'

export type AddView = 'menu' | 'food' | 'weight'
export interface ShellContext { openAdd: (v?: AddView) => void }
export const useShell = () => useOutletContext<ShellContext>()

/** Pantallas de una sola tarea: sin barra inferior, para no tapar campos ni botones. */
export const isFocusScreen = (path: string) => /^\/app\/(entrenamiento\/.+|cuestionario)$/.test(path)

const TABS = [
  { to: '/app', label: 'Hoy', Icon: House, end: true },
  { to: '/app/entrenamiento', label: 'Entrenar', Icon: Barbell },
  { to: '/app/nutricion', label: 'Nutrición', Icon: ForkKnife },
  { to: '/app/progreso', label: 'Progreso', Icon: ChartLineUp },
]

export function TabBar({ onAdd }: { onAdd: () => void }) {
  const tab = ({ to, label, Icon, end }: (typeof TABS)[number]) => (
    <NavLink key={to} to={to} end={end} className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
      {({ isActive }) => <><Icon size={24} weight={isActive ? 'fill' : 'light'} aria-hidden />{label}</>}
    </NavLink>
  )
  return (
    <nav className="tabbar" aria-label="Principal">
      {TABS.slice(0, 2).map(tab)}
      <button type="button" className="tab-add" aria-label="Registrar" aria-haspopup="dialog" onClick={onAdd}><Plus size={24} weight="bold" aria-hidden /></button>
      {TABS.slice(2).map(tab)}
    </nav>
  )
}

export function AddSheet({ me, view, setView }: { me: Client; view: AddView | null; setView: (v: AddView | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { addWater } = useDaily(me.id)
  const close = () => setView(null)
  useEffect(() => {
    const d = ref.current
    if (view && !d?.open) d?.showModal()
    if (!view && d?.open) d.close()
  }, [view])
  const title = view === 'food' ? 'Registrar comida' : view === 'weight' ? 'Registrar peso' : 'Registrar'
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onClose={close} onClick={e => { if (e.target === e.currentTarget) close() }}>
      {view && (
        <div className="sheet-body">
          <div className="row between"><h3>{title}</h3><button type="button" className="icon-btn" aria-label="Cerrar" onClick={close}><X size={20} aria-hidden /></button></div>
          {view === 'menu' && (
            <div className="menu-list">
              <button type="button" onClick={() => setView('food')}><ForkKnife size={24} weight="light" aria-hidden /><span>Comida</span><CaretRight size={16} aria-hidden /></button>
              <button type="button" onClick={() => { addWater(250); close() }}><Drop size={24} weight="light" aria-hidden /><span>Un vaso de agua</span><span className="muted small">250 ml</span></button>
              {me.plan !== 'free' && <button type="button" onClick={() => setView('weight')}><Scales size={24} weight="light" aria-hidden /><span>Peso</span><CaretRight size={16} aria-hidden /></button>}
              <Link to="/app/entrenamiento" onClick={close}><Barbell size={24} weight="light" aria-hidden /><span>Entrenamiento</span><CaretRight size={16} aria-hidden /></Link>
            </div>
          )}
          {view === 'food' && <FoodForm me={me} onDone={close} />}
          {view === 'weight' && <WeightForm me={me} onDone={close} />}
        </div>
      )}
    </dialog>
  )
}

function FoodForm({ me, onDone }: { me: Client; onDone: () => void }) {
  const { addFood } = useDaily(me.id)
  const [f, setF] = useState({ name: '', kcal: '', protein: '', carbs: '', fat: '' })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    addFood({ name: f.name.trim(), kcal: Number(f.kcal), protein: Number(f.protein), carbs: Number(f.carbs), fat: Number(f.fat) })
    onDone()
  }
  const num = (k: 'kcal' | 'protein' | 'carbs' | 'fat', label: string, max: number, required = false) => (
    <label className="field">{label}<input type="number" inputMode="decimal" min={0} max={max} step="any" required={required} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></label>
  )
  return (
    <form className="stack" onSubmit={submit}>
      <label className="field">¿Qué comiste?<input type="text" required autoFocus value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label>
      {num('kcal', 'Calorías (kcal)', 10000, true)}
      <div className="macro-fields">{num('protein', 'Proteína (g)', 1000)}{num('carbs', 'Carbos (g)', 1000)}{num('fat', 'Grasas (g)', 1000)}</div>
      <button className="btn primary lg" disabled={!f.name.trim() || !f.kcal}>Guardar comida</button>
    </form>
  )
}

function WeightForm({ me, onDone }: { me: Client; onDone: () => void }) {
  const { addMeasure } = useStore()
  const [w, setW] = useState('')
  return (
    <form className="stack" onSubmit={e => { e.preventDefault(); addMeasure(me.id, { date: new Date().toISOString(), weightKg: Number(w) }); onDone() }}>
      <label className="field">Peso (kg)<input type="number" inputMode="decimal" min={20} max={400} step="0.1" required autoFocus value={w} onChange={e => setW(e.target.value)} /></label>
      <button className="btn primary lg" disabled={!w}>Guardar peso</button>
    </form>
  )
}

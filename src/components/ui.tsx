import { Play } from '@phosphor-icons/react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Plan, Semaforo } from '../types'

export const fmtDate = (iso?: string, withYear = true) => iso ? new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) }) : '—'
export const fmtMoney = (n: number) => n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })
export const planName = (p: Plan) => ({ free: 'Free', plus: 'Plus', premium: 'Premium' }[p])
export const daysUntil = (iso?: string) => iso ? Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000) : undefined

export function SemaforoBadge({ s }: { s?: Semaforo }) {
  if (!s) return <span className="badge">Sin evaluar</span>
  const m = { verde: ['green', 'Verde'], naranja: ['amber', 'Naranja'], rojo: ['red', 'Rojo'] }[s]
  return <span className={`badge ${m[0]}`}><i className="dot" />{m[1]}</span>
}

export function StatusBadge({ s }: { s: string }) {
  const color: Record<string, string> = { activo: 'green', nuevo: 'blue', vencido: 'amber', suspendido: 'red', aprobada: 'green', borrador: 'amber', archivada: '', abierto: 'amber', cerrado: 'green', pagado: 'green', pendiente: 'amber' }
  return <span className={`badge ${color[s] ?? ''}`}>{s}</span>
}

export function PlanBadge({ p }: { p: Plan }) { return <span className={`badge ${p === 'premium' ? 'blue' : p === 'plus' ? 'green' : ''}`}>{planName(p)}</span> }

export function Alert({ tone = '', title, children }: { tone?: 'green' | 'amber' | 'red' | 'blue' | ''; title?: string; children?: ReactNode }) {
  return <div className={`alert ${tone}`} role={tone === 'red' ? 'alert' : undefined}>{title && <strong>{title}</strong>}{children}</div>
}

export function Kpi({ value, label, to }: { value: ReactNode; label: string; to?: string }) {
  const inner = <div className="card kpi"><b>{value}</b><span>{label}</span></div>
  return to ? <Link to={to} style={{ textDecoration: 'none', color: 'inherit' }}>{inner}</Link> : inner
}

export function PageHead({ title, sub, actions }: { title: string; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="row between" style={{ marginBottom: 24, alignItems: 'flex-end' }}>
      <div className="stack-s"><h2>{title}</h2>{sub && <p className="muted">{sub}</p>}</div>
      {actions && <div className="row">{actions}</div>}
    </div>
  )
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (t: T) => void }) {
  return <div className="tabs" role="tablist">{tabs.map(t => <button key={t.id} role="tab" aria-selected={value === t.id} className={value === t.id ? 'on' : ''} onClick={() => onChange(t.id)}>{t.label}</button>)}</div>
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="card soft stack-s" style={{ textAlign: 'center', padding: 32 }}><h3>{title}</h3><div className="muted">{children}</div></div>
}

export function PlanGate({ need, plan, children, title }: { need: 'plus' | 'premium'; plan: Plan; children: ReactNode; title?: string }) {
  const ok = need === 'plus' ? plan !== 'free' : plan === 'premium'
  if (ok) return <>{children}</>
  return (
    <div className="card soft stack" style={{ textAlign: 'center', padding: 40 }}>
      <h3>{title ?? 'Disponible en un plan superior'}</h3>
      <p className="muted">Esta sección está incluida en el plan {need === 'plus' ? 'Plus y Premium' : 'Premium'}.</p>
      <div><Link to="/app/suscripcion" className="btn primary">Ver planes</Link></div>
    </div>
  )
}

export function Video({ label }: { label: string }) {
  return <div className="video" role="img" aria-label={`Video demostrativo: ${label}`}><div><div className="play"><Play size={22} weight="fill" aria-hidden /></div><div style={{ fontWeight: 600 }}>{label}</div><div className="tiny" style={{ opacity: .8 }}>Video demostrativo pendiente de carga</div></div></div>
}

export function Confirm({ label, onConfirm, danger, className = 'btn sm' }: { label: string; onConfirm: () => void; danger?: boolean; className?: string }) {
  const [ask, setAsk] = useState(false)
  if (!ask) return <button className={`${className} ${danger ? 'danger' : ''}`} onClick={() => setAsk(true)}>{label}</button>
  return <span className="row" style={{ gap: 6 }}><span className="small">¿Confirmas?</span><button className="btn sm danger" onClick={() => { setAsk(false); onConfirm() }}>Sí</button><button className="btn sm" onClick={() => setAsk(false)}>No</button></span>
}

/* ───── Gráficas SVG sencillas ───── */
export function LineChart({ data, unit, height = 180, color = 'var(--accent)' }: { data: { label: string; value: number }[]; unit?: string; height?: number; color?: string }) {
  if (data.length < 2) return <p className="muted small">Registra al menos dos mediciones para ver la gráfica.</p>
  const W = 560, H = height, pl = 40, pr = 12, pt = 12, pb = 26
  const vals = data.map(d => d.value)
  const min = Math.floor(Math.min(...vals) - 1), max = Math.ceil(Math.max(...vals) + 1)
  const x = (i: number) => pl + (i * (W - pl - pr)) / (data.length - 1)
  const y = (v: number) => pt + (1 - (v - min) / (max - min || 1)) * (H - pt - pb)
  const ticks = [min, (min + max) / 2, max]
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Gráfica de evolución${unit ? ` en ${unit}` : ''}`} style={{ width: '100%', height: 'auto' }}>
      {ticks.map(t => <g key={t}><line x1={pl} x2={W - pr} y1={y(t)} y2={y(t)} stroke="var(--line)" /><text x={pl - 6} y={y(t) + 4} textAnchor="end">{Math.round(t * 10) / 10}</text></g>)}
      <polyline fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" points={data.map((d, i) => `${x(i)},${y(d.value)}`).join(' ')} />
      {data.map((d, i) => <circle key={i} cx={x(i)} cy={y(d.value)} r={i === data.length - 1 ? 5 : 3} fill={color} />)}
      {data.map((d, i) => (i % Math.ceil(data.length / 6) === 0 || i === data.length - 1) && <text key={`l${i}`} x={x(i)} y={H - 8} textAnchor="middle">{d.label}</text>)}
    </svg>
  )
}

export function BarChart({ data, height = 160 }: { data: { label: string; value: number }[]; height?: number }) {
  const W = 560, H = height, pl = 30, pb = 24, pt = 10
  const max = Math.max(1, ...data.map(d => d.value))
  const bw = (W - pl - 10) / data.length
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Gráfica de barras" style={{ width: '100%', height: 'auto' }}>
      <line x1={pl} x2={W - 6} y1={H - pb} y2={H - pb} stroke="var(--line)" />
      {data.map((d, i) => {
        const h = (d.value / max) * (H - pb - pt)
        return <g key={i}><rect x={pl + i * bw + bw * 0.18} y={H - pb - h} width={bw * 0.64} height={h} rx="3" fill="var(--accent)" /><text x={pl + i * bw + bw / 2} y={H - 8} textAnchor="middle">{d.label}</text><text x={pl + i * bw + bw / 2} y={H - pb - h - 4} textAnchor="middle">{d.value}</text></g>
      })}
    </svg>
  )
}

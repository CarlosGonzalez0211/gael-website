import { List, User } from '@phosphor-icons/react'
import { useState, type ReactNode } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BRAND } from '../data/content'
import { useStore } from '../state/store'
import { AddSheet, TabBar, isFocusScreen, type AddView, type ShellContext } from './AppShell'

export function Logo({ to = '/', bare }: { to?: string; bare?: boolean }) {
  return (
    <Link to={to} className="logo" aria-label={BRAND}>
      <svg viewBox="0 0 28 16" fill="none" aria-hidden="true"><path d="M1 9h6l2.5-6 3.5 11 3-8 1.5 3H27" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {!bare && BRAND}
    </Link>
  )
}

export function PublicLayout() {
  const { session, me, logout } = useStore()
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  const links: [string, string][] = [['/', 'Inicio'], ['/como-funciona', 'Cómo funciona'], ['/planes', 'Planes'], ['/rutina-muestra', 'Rutina de muestra'], ['/sobre-nosotros', 'Sobre nosotros'], ['/faq', 'Preguntas frecuentes']]
  return (
    <>
      <header className="topbar">
        <div className="container">
          <div className="bar">
          <Logo bare />
          <button className="btn sm menu-btn" aria-expanded={open} aria-label="Menú" onClick={() => setOpen(o => !o)}><List size={16} aria-hidden /> Menú</button>
          <nav className={`nav ${open ? 'open' : ''}`} onClick={() => setOpen(false)} aria-label="Principal">
            {links.map(([to, l]) => <NavLink key={to} to={to} end className={({ isActive }) => `link ${isActive ? 'active' : ''}`}>{l}</NavLink>)}
            {session ? (
              <>
                <Link className="btn sm primary" to={session.role === 'admin' ? '/admin' : '/app'}>{session.role === 'admin' ? 'Panel admin' : `Mi panel${me ? ` · ${me.name.split(' ')[0]}` : ''}`}</Link>
                <button className="btn sm" onClick={() => { logout(); nav('/') }}>Salir</button>
              </>
            ) : (
              <>
                <Link className="btn sm" to="/login">Iniciar sesión</Link>
                <Link className="btn sm primary" to="/registro">Regístrate</Link>
              </>
            )}
          </nav>
          </div>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="footer">
        <div className="container stack">
          <div className="row between">
            <Logo />
            <div className="row small">
              <Link to="/privacidad">Aviso de privacidad</Link><Link to="/terminos">Términos</Link>
              <span className="muted">Redes sociales: pendientes de definir</span>
            </div>
          </div>
          <p className="tiny muted">Contenido educativo. No sustituye la consulta médica o nutricional. No garantizamos resultados específicos.</p>
        </div>
      </footer>
    </>
  )
}

export interface NavItem { to: string; label: string; icon: ReactNode; end?: boolean; badge?: number }

export function PanelLayout({ role, items }: { role: 'cliente' | 'admin'; items: NavItem[] }) {
  const { session, logout, me } = useStore()
  const [open, setOpen] = useState(false)
  const [add, setAdd] = useState<AddView | null>(null)
  const loc = useLocation()
  const nav = useNavigate()
  if (!session || session.role !== role) return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  const client = role === 'cliente' && me
  const tabs = client && !isFocusScreen(loc.pathname)
  const shell: ShellContext = { openAdd: (v = 'menu') => setAdd(v) }
  return (
    <div className={tabs ? 'has-tabs' : undefined}>
      <div className="demo-banner">Prototipo con datos de demostración</div>
      {client ? <div className="mobilebar client-bar">
        <Logo to="/app" />
        <Link to="/app/mas" className="icon-btn" aria-label="Perfil y más secciones"><User size={20} aria-hidden /></Link>
      </div> : <div className="mobilebar">
        <button className="btn sm" aria-label="Abrir menú" onClick={() => setOpen(true)}><List size={18} aria-hidden /></button>
        <Logo to="/admin" />
      </div>}
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="shell">
        <aside className={`side ${open ? 'open' : ''}`} onClick={() => setOpen(false)} aria-label="Navegación del panel">
          <Logo to={role === 'admin' ? '/admin' : '/app'} />
          <div className="tiny muted" style={{ padding: '0 12px 8px' }}>{role === 'admin' ? 'Panel del entrenador' : me?.name}</div>
          {items.map(i => (
            <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => `item ${isActive ? 'active' : ''}`}>
              <span aria-hidden>{i.icon}</span>{i.label}{!!i.badge && <span className="badge red count">{i.badge}</span>}
            </NavLink>
          ))}
          <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 16 }}>
            <Link to="/" className="btn sm">Ver sitio público</Link>
            <button className="btn sm" onClick={() => { logout(); nav('/') }}>Cerrar sesión</button>
          </div>
        </aside>
        <div className="main"><Outlet context={shell} /></div>
      </div>
      {tabs && <TabBar onAdd={() => setAdd('menu')} />}
      {client && <AddSheet me={client} view={add} setView={setAdd} />}
    </div>
  )
}

export function Section({ children, alt, id }: { children: ReactNode; alt?: boolean; id?: string }) {
  return <section id={id} className="section" style={alt ? { background: 'var(--surface)', borderBlock: '1px solid var(--line)' } : undefined}><div className="container">{children}</div></section>
}

import { useState, type ReactNode } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BRAND } from '../data/content'
import { useStore } from '../state/store'

export function Logo({ to = '/' }: { to?: string }) {
  return <Link to={to} className="logo"><i>G</i>{BRAND}</Link>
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
          <Logo />
          <button className="btn sm menu-btn" aria-expanded={open} aria-label="Menú" onClick={() => setOpen(o => !o)}>☰ Menú</button>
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

export interface NavItem { to: string; label: string; icon: string; end?: boolean; badge?: number }

export function PanelLayout({ role, items }: { role: 'cliente' | 'admin'; items: NavItem[] }) {
  const { session, logout, me, ready } = useStore()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const nav = useNavigate()
  if (!ready) return <div className="container section muted">Cargando…</div>
  if (!session || session.role !== role) return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  return (
    <>
      <div className="demo-banner">Versión en desarrollo · todavía sin cobros en línea ni textos legales definitivos</div>
      <div className="mobilebar">
        <button className="btn sm" aria-label="Abrir menú" onClick={() => setOpen(true)}>☰</button>
        <Logo to={role === 'admin' ? '/admin' : '/app'} />
      </div>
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
            <button className="btn sm" onClick={async () => { await logout(); nav('/') }}>Cerrar sesión</button>
          </div>
        </aside>
        <div className="main"><Outlet /></div>
      </div>
    </>
  )
}

export function Section({ children, alt, id }: { children: ReactNode; alt?: boolean; id?: string }) {
  return <section id={id} className="section" style={alt ? { background: 'var(--surface)', borderBlock: '1px solid var(--line)' } : undefined}><div className="container">{children}</div></section>
}

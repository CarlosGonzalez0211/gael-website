import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { PanelLayout, PublicLayout, type NavItem } from './components/Layouts'
import { About, FaqPage, Home, HowItWorks, Legal, Login, NewPassword, Plans, PublicTips, Register, SampleRoutine } from './pages/public/Public'
import { Questionnaire, QuestionnaireResult } from './pages/onboarding/Questionnaire'
import { ClientHome, FollowUp, Injuries, Library, LibraryDetail, MyTraining, Profile, Progress, SessionRunner, Subscription, Supplements, Support, TipsLibrary } from './pages/client/Client'
import { AdminContent, AdminHome, AdminLibrary, AdminPayments, AdminProgress, AdminQuestionnaires, AdminRoutines, AdminSupport, ClientFile, Clients, RoutineEditor } from './pages/admin/Admin'
import { HealthConsent } from './components/HealthConsent'
import { Goals, Reports, SportsCalendar, Swaps } from './pages/Premium'
import { useStore } from './state/store'

function ScrollTop() { const { pathname } = useLocation(); useEffect(() => { window.scrollTo(0, 0) }, [pathname]); return null }

export default function App() {
  const { me, clients } = useStore()
  const unread = me?.notices.filter(n => !n.read).length
  const clientNav: NavItem[] = [
    { to: '/app', label: 'Inicio', icon: '🏠', end: true, badge: unread },
    { to: '/app/entrenamiento', label: 'Mi entrenamiento', icon: '🏋️' },
    { to: '/app/progreso', label: 'Mi progreso', icon: '📈' },
    { to: '/app/seguimiento', label: 'Seguimiento', icon: '📝' },
    { to: '/app/biblioteca', label: 'Biblioteca', icon: '📚' },
    { to: '/app/cambios', label: 'Cambiar ejercicio', icon: '🔁' },
    { to: '/app/objetivos', label: 'Mis objetivos', icon: '🎯' },
    { to: '/app/calendario', label: 'Calendario deportivo', icon: '📅' },
    { to: '/app/informes', label: 'Informes', icon: '🧮' },
    { to: '/app/suplementos', label: 'Suplementación', icon: '💊' },
    { to: '/app/lesiones', label: 'Lesiones', icon: '🩹' },
    { to: '/app/tips', label: 'Consejos', icon: '💡' },
    { to: '/app/suscripcion', label: 'Mi suscripción', icon: '💳' },
    { to: '/app/perfil', label: 'Mi perfil', icon: '👤' },
    { to: '/app/soporte', label: 'Atención al cliente', icon: '💬' },
  ]
  const reds = clients.filter(c => c.safety?.semaforo === 'rojo' && c.redDecision === 'pendiente').length
  const drafts = clients.filter(c => c.draft).length
  const open = clients.reduce((a, c) => a + c.tickets.filter(t => t.status === 'abierto' && t.messages.at(-1)?.from === 'cliente').length, 0)
  const adminNav: NavItem[] = [
    { to: '/admin', label: 'Inicio', icon: '🏠', end: true, badge: reds },
    { to: '/admin/clientes', label: 'Clientes', icon: '👥' },
    { to: '/admin/cuestionarios', label: 'Cuestionarios', icon: '📋' },
    { to: '/admin/rutinas', label: 'Rutinas', icon: '🏋️', badge: drafts },
    { to: '/admin/biblioteca', label: 'Biblioteca', icon: '📚' },
    { to: '/admin/seguimiento', label: 'Seguimiento', icon: '📈' },
    { to: '/admin/pagos', label: 'Suscripciones y pagos', icon: '💳' },
    { to: '/admin/soporte', label: 'Atención al cliente', icon: '💬', badge: open },
    { to: '/admin/contenido', label: 'Contenido', icon: '🧾' },
  ]
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="como-funciona" element={<HowItWorks />} />
          <Route path="planes" element={<Plans />} />
          <Route path="rutina-muestra" element={<SampleRoutine />} />
          <Route path="sobre-nosotros" element={<About />} />
          <Route path="faq" element={<FaqPage />} />
          <Route path="consejos" element={<PublicTips />} />
          <Route path="login" element={<Login />} />
          <Route path="registro" element={<Register />} />
          <Route path="nueva-contrasena" element={<NewPassword />} />
          <Route path="privacidad" element={<Legal kind="privacidad" />} />
          <Route path="terminos" element={<Legal kind="terminos" />} />
        </Route>
        <Route path="app" element={<PanelLayout role="cliente" items={clientNav} />}>
          <Route index element={<ClientHome />} />
          <Route path="cuestionario" element={<HealthConsent><Questionnaire /></HealthConsent>} />
          <Route path="resultado" element={<QuestionnaireResult />} />
          <Route path="entrenamiento" element={<MyTraining />} />
          <Route path="entrenamiento/:idx" element={<SessionRunner />} />
          <Route path="progreso" element={<Progress />} />
          <Route path="seguimiento" element={<FollowUp />} />
          <Route path="biblioteca" element={<Library />} />
          <Route path="biblioteca/:id" element={<LibraryDetail />} />
          <Route path="suplementos" element={<Supplements />} />
          <Route path="suplementos/:name" element={<Supplements />} />
          <Route path="lesiones" element={<Injuries />} />
          <Route path="tips" element={<TipsLibrary />} />
          <Route path="suscripcion" element={<Subscription />} />
          <Route path="perfil" element={<Profile />} />
          <Route path="soporte" element={<Support />} />
          <Route path="cambios" element={<Swaps />} />
          <Route path="objetivos" element={<Goals />} />
          <Route path="calendario" element={<SportsCalendar />} />
          <Route path="informes" element={<Reports />} />
        </Route>
        <Route path="admin" element={<PanelLayout role="admin" items={adminNav} />}>
          <Route index element={<AdminHome />} />
          <Route path="clientes" element={<Clients />} />
          <Route path="clientes/:id" element={<ClientFile />} />
          <Route path="cuestionarios" element={<AdminQuestionnaires />} />
          <Route path="rutinas" element={<AdminRoutines />} />
          <Route path="rutinas/:id" element={<RoutineEditor />} />
          <Route path="biblioteca" element={<AdminLibrary />} />
          <Route path="seguimiento" element={<AdminProgress />} />
          <Route path="pagos" element={<AdminPayments />} />
          <Route path="soporte" element={<AdminSupport />} />
          <Route path="contenido" element={<AdminContent />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

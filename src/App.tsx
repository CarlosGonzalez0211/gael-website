import { BookOpen, Barbell, ChartLineUp, ChatCircle, ClipboardText, CreditCard, FirstAid, ForkKnife, House, Lightbulb, NotePencil, Pill, Receipt, User, Users } from '@phosphor-icons/react'
import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { PanelLayout, PublicLayout, type NavItem } from './components/Layouts'
import { About, FaqPage, HowItWorks, Legal, Login, Plans, PublicTips, Register, SampleRoutine } from './pages/public/Public'
import { Questionnaire, QuestionnaireResult } from './pages/onboarding/Questionnaire'
import { FollowUp, Injuries, Library, LibraryDetail, MyTraining, Profile, Progress, SessionRunner, Subscription, Supplements, Support, TipsLibrary } from './pages/client/Client'
import { MorePage, Nutrition, Today } from './pages/client/Today'
import { AdminContent, AdminHome, AdminLibrary, AdminPayments, AdminProgress, AdminQuestionnaires, AdminRoutines, AdminSupport, ClientFile, Clients, RoutineEditor } from './pages/admin/Admin'
import { useStore } from './state/store'

function ScrollTop() { const { pathname } = useLocation(); useEffect(() => { window.scrollTo(0, 0) }, [pathname]); return null }

/** The home page is the landing page, a separate HTML entry: leave the app with a full page load. */
function ToLanding() { useEffect(() => { window.location.replace('/') }, []); return null }

export default function App() {
  const { me, clients } = useStore()
  const unread = me?.notices.filter(n => !n.read).length
  const clientNav: NavItem[] = [
    { to: '/app', label: 'Hoy', icon: <House size={18} weight="light" />, end: true, badge: unread },
    { to: '/app/entrenamiento', label: 'Mi entrenamiento', icon: <Barbell size={18} weight="light" /> },
    { to: '/app/nutricion', label: 'Nutrición', icon: <ForkKnife size={18} weight="light" /> },
    { to: '/app/progreso', label: 'Mi progreso', icon: <ChartLineUp size={18} weight="light" /> },
    { to: '/app/seguimiento', label: 'Seguimiento', icon: <NotePencil size={18} weight="light" /> },
    { to: '/app/biblioteca', label: 'Biblioteca', icon: <BookOpen size={18} weight="light" /> },
    { to: '/app/suplementos', label: 'Suplementación', icon: <Pill size={18} weight="light" /> },
    { to: '/app/lesiones', label: 'Lesiones', icon: <FirstAid size={18} weight="light" /> },
    { to: '/app/tips', label: 'Consejos', icon: <Lightbulb size={18} weight="light" /> },
    { to: '/app/suscripcion', label: 'Mi suscripción', icon: <CreditCard size={18} weight="light" /> },
    { to: '/app/perfil', label: 'Mi perfil', icon: <User size={18} weight="light" /> },
    { to: '/app/soporte', label: 'Atención al cliente', icon: <ChatCircle size={18} weight="light" /> },
  ]
  const reds = clients.filter(c => c.safety?.semaforo === 'rojo' && c.redDecision === 'pendiente').length
  const drafts = clients.filter(c => c.draft).length
  const open = clients.reduce((a, c) => a + c.tickets.filter(t => t.status === 'abierto' && t.messages.at(-1)?.from === 'cliente').length, 0)
  const adminNav: NavItem[] = [
    { to: '/admin', label: 'Inicio', icon: <House size={18} weight="light" />, end: true, badge: reds },
    { to: '/admin/clientes', label: 'Clientes', icon: <Users size={18} weight="light" /> },
    { to: '/admin/cuestionarios', label: 'Cuestionarios', icon: <ClipboardText size={18} weight="light" /> },
    { to: '/admin/rutinas', label: 'Rutinas', icon: <Barbell size={18} weight="light" />, badge: drafts },
    { to: '/admin/biblioteca', label: 'Biblioteca', icon: <BookOpen size={18} weight="light" /> },
    { to: '/admin/seguimiento', label: 'Seguimiento', icon: <ChartLineUp size={18} weight="light" /> },
    { to: '/admin/pagos', label: 'Suscripciones y pagos', icon: <CreditCard size={18} weight="light" /> },
    { to: '/admin/soporte', label: 'Atención al cliente', icon: <ChatCircle size={18} weight="light" />, badge: open },
    { to: '/admin/contenido', label: 'Contenido', icon: <Receipt size={18} weight="light" /> },
  ]
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<ToLanding />} />
          <Route path="como-funciona" element={<HowItWorks />} />
          <Route path="planes" element={<Plans />} />
          <Route path="rutina-muestra" element={<SampleRoutine />} />
          <Route path="sobre-nosotros" element={<About />} />
          <Route path="faq" element={<FaqPage />} />
          <Route path="consejos" element={<PublicTips />} />
          <Route path="login" element={<Login />} />
          <Route path="registro" element={<Register />} />
          <Route path="privacidad" element={<Legal kind="privacidad" />} />
          <Route path="terminos" element={<Legal kind="terminos" />} />
        </Route>
        <Route path="app" element={<PanelLayout role="cliente" items={clientNav} />}>
          <Route index element={<Today />} />
          <Route path="nutricion" element={<Nutrition />} />
          <Route path="mas" element={<MorePage items={clientNav} />} />
          <Route path="cuestionario" element={<Questionnaire />} />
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

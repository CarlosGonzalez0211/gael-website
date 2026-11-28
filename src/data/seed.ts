import type { Answers, Client, Plan, ClientStatus, SessionLog } from '../types'
import { evaluateSafety } from '../engine/safety'
import { generateRoutine } from '../engine/generator'

const day = (n: number) => new Date(Date.now() + n * 86400000).toISOString()

export const SAMPLE_ANSWERS: Answers = {
  nombre: 'Cliente Demo', edad: 28, sexo: 'Hombre', pesoKg: 78, estaturaCm: 176,
  objetivo: 'hipertrofia', evento: '', dias: '4', horario: 'tarde', duracion: '60-90', lugar: 'gimnasio',
  entrenado: 'actual', tiempoTotal: '2-5a', frecuenciaPrevia: '4 días/semana', tipos: ['Pesas / musculación'], evita: '', constancia: '3', autoNivel: 'intermedio',
  programaPrevio: 'si', resultados: ['Gané masa muscular'], funciono: '', familiaridad: { tecnica: 3, fallo: 3, rir: 2, progresion: 3, grupos: 3 },
  banderas: ['ninguno'], tieneCondicion: 'no', tieneLesion: 'no', tomaMedicamentos: 'no', cirugias: 'no', fracturas: 'no', hospitalizacion: 'no',
  actividad: 'poco', pasos: '5-8k', sueno: '7-8', calidadSueno: '4', horariosSueno: 'si', estres: '2', afectaRecuperacion: 'poco', otraActividad: 'no',
  estrategiaNutricional: 'flexible', comidas: '4', dificultadDieta: '2', agua: 2.5, cafeina: ['Café'], alcohol: 'oca', tabaco: 'no', suplementos: ['Proteína', 'Creatina'], disposicionCambio: '4', disposicionPlan: '5',
}

function mk(id: string, name: string, email: string, plan: Plan, status: ClientStatus, regDays: number, extra: Partial<Client> = {}): Client {
  return {
    id, name, email, plan, status, registeredAt: day(-regDays), history: [], notes: [], logs: [], measures: [], evaluations: [], notices: [], payments: [],
    tickets: [], suggestions: [], activity: [{ date: day(-regDays), text: 'Cuenta creada' }], ...extra,
  }
}

function withProgram(c: Client, a: Answers): Client {
  const safety = evaluateSafety(a)
  const r = { ...generateRoutine(a, safety, { version: 1 }), status: 'aprobada' as const, approvedAt: day(-20), createdAt: day(-21), reviewDate: day(8) }
  return { ...c, answers: a, safety, routine: r }
}

function fakeLogs(c: Client): SessionLog[] {
  if (!c.routine) return []
  const out: SessionLog[] = []
  for (let w = 0; w < 3; w++) {
    c.routine.sessions.forEach((s, i) => {
      const sets: SessionLog['sets'] = {}
      s.exercises.forEach(e => { sets[e.exerciseId] = Array.from({ length: e.sets }, (_, k) => ({ weight: 20 + i * 5 + w * 2.5 + k, reps: 10 - k })) })
      out.push({ id: `l_${w}_${i}`, date: day(-(20 - w * 7 - i * 2)), sessionName: s.name, routineVersion: 1, sets, completed: true })
    })
  }
  return out.sort((a, b) => b.date.localeCompare(a.date))
}

export function buildSeed(): Client[] {
  // 1) Cliente demo con programa activo
  let demo = mk('c_demo', 'Cliente Demo', 'cliente@demo.mx', 'plus', 'activo', 25, { renewalAt: day(12) })
  demo = withProgram(demo, SAMPLE_ANSWERS)
  demo.logs = fakeLogs(demo)
  demo.measures = [
    { date: day(-24), weightKg: 79.2, waistCm: 84, chestCm: 100, armCm: 35 }, { date: day(-17), weightKg: 78.9 },
    { date: day(-10), weightKg: 78.4, waistCm: 83.5 }, { date: day(-3), weightKg: 78, waistCm: 83, chestCm: 101, armCm: 35.5 },
  ]
  demo.notices = [{ id: 'n1', date: day(-1), text: 'Recuerda registrar tu peso corporal esta semana.', read: false, from: 'entrenador' }]
  demo.payments = [{ id: 'p1', date: day(-18), amount: 219, concept: 'Suscripción Plus', status: 'pagado' }, { id: 'p0', date: day(-48), amount: 219, concept: 'Suscripción Plus', status: 'pagado' }]
  demo.notes = [{ id: 'nt1', date: day(-15), text: 'Prefiere entrenar por las tardes. Revisar técnica en sentadilla.' }]
  demo.activity = [{ date: day(-20), text: 'Rutina v1 aprobada y asignada' }, { date: day(-25), text: 'Cuestionario enviado · semáforo verde' }, { date: day(-25), text: 'Cuenta creada' }]

  // 2) Naranja con borrador pendiente (rodilla)
  const ana = { ...SAMPLE_ANSWERS, nombre: 'Ana Ruiz', sexo: 'Mujer', edad: 34, pesoKg: 64, estaturaCm: 165, objetivo: 'recomposicion', dias: '3', duracion: '45-60', lugar: 'casa-equipo', equipo: ['mancuernas', 'bandas', 'banco-plano'], cargas: { mancuernaMax: 12 }, autoNivel: 'principiante', tiempoTotal: '3-6m', constancia: '2', entrenado: 'actual',
    tieneLesion: 'si', zonas: ['Rodilla derecha'], detalleZonas: { 'Rodilla derecha': { diagnostico: 'si', diagnosticoTexto: 'Condromalacia leve', tiempo: '3-6m', intensidad: 3, empeora: 'Bajar escaleras', sinDolor: 'Caminar', cuando: 'despues' } },
    sueno: '6-7', estres: '4', familiaridad: { tecnica: 2, fallo: 1, rir: 1, progresion: 2, grupos: 2 } }
  let c2 = mk('c_ana', 'Ana Ruiz', 'ana@demo.mx', 'plus', 'activo', 3, { renewalAt: day(27) })
  const s2 = evaluateSafety(ana)
  c2 = { ...c2, answers: ana, safety: s2, draft: generateRoutine(ana, s2, { version: 1 }), activity: [{ date: day(-3), text: 'Cuestionario enviado · semáforo naranja' }, { date: day(-3), text: 'Cuenta creada' }], payments: [{ id: 'pa', date: day(-3), amount: 219, concept: 'Suscripción Plus', status: 'pagado' }] }

  // 3) Rojo pendiente de valoración
  const luis = { ...SAMPLE_ANSWERS, nombre: 'Luis Herrera', edad: 47, pesoKg: 96, estaturaCm: 172, objetivo: 'grasa', banderas: ['pecho', 'mareos'], tieneCondicion: 'si', condiciones: ['hipertension'], condicionControlada: 'nose', autoNivel: 'principiante', entrenado: 'nunca', tiempoTotal: undefined }
  let c3 = mk('c_luis', 'Luis Herrera', 'luis@demo.mx', 'premium', 'activo', 1, { renewalAt: day(29) })
  c3 = { ...c3, answers: luis, safety: evaluateSafety(luis), redDecision: 'pendiente', activity: [{ date: day(-1), text: 'Cuestionario enviado · semáforo rojo' }, { date: day(-1), text: 'Cuenta creada' }], payments: [{ id: 'pl', date: day(-1), amount: 259, concept: 'Suscripción Premium', status: 'pagado' }] }

  // 4) Nuevo sin cuestionario
  const c4 = mk('c_sofia', 'Sofía Mendoza', 'sofia@demo.mx', 'plus', 'nuevo', 0, { renewalAt: day(30), payments: [{ id: 'ps', date: day(0), amount: 219, concept: 'Suscripción Plus', status: 'pagado' }], notices: [{ id: 'ns', date: day(0), text: '¡Bienvenida! Completa tu cuestionario para que preparemos tu programa.', read: false, from: 'sistema' }] })

  // 5) Premium con deporte, programa activo y sugerencia de la IA
  const diego = { ...SAMPLE_ANSWERS, nombre: 'Diego Torres', edad: 25, objetivo: 'hipertrofia', dias: '5', autoNivel: 'avanzado', tiempoTotal: '>5a', constancia: '4', otraActividad: 'si', deportes: [{ actividad: 'Fútbol', dias: [5], tipo: 'competencia', prioridad: 'alta' }, { actividad: 'Fútbol', dias: [1, 3], tipo: 'entrenamiento', prioridad: 'importante' }], familiaridad: { tecnica: 4, fallo: 4, rir: 4, progresion: 4, grupos: 4 } }
  let c5 = withProgram(mk('c_diego', 'Diego Torres', 'diego@demo.mx', 'premium', 'activo', 40, { renewalAt: day(5) }), diego)
  c5.logs = fakeLogs(c5).slice(0, 6)
  c5.suggestions = [{ id: 's_d1', date: day(-1), dismissed: false, reason: 'Adherencia baja en las últimas 2 semanas y reporta cansancio: considerar adelantar la revisión y reducir volumen.' }]
  c5.evaluations = [{ id: 'e_d1', date: day(-1), feeling: 2, completedSessions: 'casi', improved: false, difficulties: 'Fatiga después de los partidos', pain: false, painDetail: '', availabilityChanged: false, goalChange: false }]

  // 6) Vencido
  let c6 = withProgram(mk('c_marta', 'Marta Salinas', 'marta@demo.mx', 'plus', 'vencido', 70, { renewalAt: day(-6) }), { ...SAMPLE_ANSWERS, nombre: 'Marta Salinas', sexo: 'Mujer', objetivo: 'salud', dias: '3', autoNivel: 'principiante', tiempoTotal: '3-6m' })
  c6.payments = [{ id: 'pm', date: day(-36), amount: 219, concept: 'Suscripción Plus', status: 'pagado' }]

  // 7) Suspendido
  const c7 = mk('c_raul', 'Raúl Campos', 'raul@demo.mx', 'plus', 'suspendido', 90, { notes: [{ id: 'nr', date: day(-5), text: 'Pausado a petición del cliente por viaje.' }] })

  return [demo, c3, c2, c4, c5, c6, c7]
}


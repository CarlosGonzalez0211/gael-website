import type { Plan } from '../types'

export const BRAND = 'Gael Training' // ⚠️ nombre y logotipo pendientes de definir

export interface PlanInfo {
  id: Plan; name: string; price: number; period: string; tagline: string
  features: string[]; followUp: string; highlight?: boolean
}

export const PLANS: PlanInfo[] = [
  { id: 'free', name: 'Acceso gratuito', price: 0, period: 'sin costo', tagline: 'Conoce la plataforma y el método.', followUp: 'Sin seguimiento personalizado',
    features: ['Cómo funciona la plataforma', 'Presentación del entrenador y metodología', 'Preguntas frecuentes', 'Rutina de muestra con videos demostrativos', 'Consejos generales de entrenamiento', 'Cuenta gratuita'] },
  { id: 'plus', name: 'Plus', price: 219, period: 'MXN / mes', tagline: 'Rutina personalizada revisada por tu entrenador.', followUp: 'Evaluación cada 4 semanas', highlight: true,
    features: ['Cuestionario inicial individual', 'Rutina personalizada generada con IA', 'Revisión y aprobación del entrenador', 'Adaptación a objetivos, nivel, disponibilidad y equipo', 'Biblioteca de ejercicios con demostraciones', 'Series, repeticiones, descansos e intensidad', 'Registro de entrenamientos', 'Estadísticas básicas de progreso', 'Ajustes según tu evolución', 'Panel personal'] },
  { id: 'premium', name: 'Premium', price: 259, period: 'MXN / mes', tagline: 'Seguimiento completo y herramientas avanzadas.', followUp: 'Evaluación cada 2 semanas',
    features: ['Todo lo incluido en Plus', 'Evaluaciones más detalladas', 'Estadísticas y gráficas avanzadas', 'Objetivos por etapas', 'Historial comparativo detallado', 'Alternativas de ejercicios ampliadas', 'Planificación complementaria para otros deportes'] },
]

export const COMPARISON: [string, string, string, string][] = [
  ['Rutina personalizada', '—', 'Sí', 'Sí'],
  ['Ajustes según progreso', '—', 'Sí', 'Sí'],
  ['Biblioteca de ejercicios', 'Muestra', 'Completa', 'Completa'],
  ['Registro de entrenamientos', '—', 'Sí', 'Sí'],
  ['Evaluación periódica', '—', 'Cada 4 semanas', 'Cada 2 semanas'],
  ['Estadísticas de progreso', '—', 'Básicas', 'Avanzadas'],
  ['Objetivos por etapas', '—', '—', 'Sí'],
  ['Historial comparativo', '—', 'Básico', 'Detallado'],
  ['Alternativas de ejercicios', '—', 'Sí', 'Ampliadas'],
  ['Planificación para otros deportes', '—', '—', 'Sí'],
]

export const STEPS = [
  { t: 'Regístrate', d: 'Crea una cuenta para acceder a la plataforma.' },
  { t: 'Cuéntanos sobre ti', d: 'Completa un cuestionario sobre tus objetivos, experiencia, disponibilidad, equipo y condiciones relevantes.' },
  { t: 'Recibe tu entrenamiento', d: 'La plataforma propone una rutina personalizada y tu entrenador la revisa antes de entregártela.' },
  { t: 'Entrena y evoluciona', d: 'Consulta tu rutina, entrena y comparte tus avances para facilitar los ajustes necesarios.' },
]

export const FAQ: { q: string; a: string }[] = [
  { q: '¿Necesito experiencia previa para utilizar la plataforma?', a: 'No. El cuestionario identifica tu nivel y la rutina se ajusta a él. Cada ejercicio incluye indicaciones y demostración.' },
  { q: '¿Cómo se elabora mi rutina personalizada?', a: 'Respondes un cuestionario. Con esa información la plataforma propone un programa y tu entrenador lo revisa y aprueba antes de que lo veas.' },
  { q: '¿La rutina se adapta al equipo que tengo disponible?', a: 'Sí. Indicas qué equipo tienes y qué pesos maneja, y la rutina solo usa ejercicios que puedas realizar.' },
  { q: '¿Puedo entrenar desde casa o necesito acudir a un gimnasio?', a: 'Puedes elegir gimnasio, casa sin equipo o casa con equipo básico.' },
  { q: '¿Qué sucede si tengo una lesión o alguna condición médica?', a: 'El cuestionario incluye un cribado de seguridad. Según tus respuestas, tu programa se adapta, o tu entrenador lo revisa y puede pedirte valoración profesional antes de continuar.' },
  { q: '¿Puedo modificar mis objetivos o disponibilidad?', a: 'Sí, desde Mi perfil o en tu evaluación periódica. Tu entrenador decidirá si hace falta una nueva rutina.' },
  { q: '¿Cómo puedo consultar mi progreso?', a: 'En la sección Mi progreso verás tus registros, cargas, constancia y, en Premium, gráficas comparativas.' },
  { q: '¿Cada cuánto tiempo se actualiza mi rutina?', a: 'No hay renovaciones a fecha fija. Se ajusta según tu progreso, adherencia y necesidades. Plus se evalúa cada 4 semanas y Premium cada 2.' },
  { q: '¿Cómo puedo contratar o cancelar un plan?', a: 'Desde Mi suscripción puedes cambiar de plan, renovar o cancelar.' },
  { q: '¿Necesito conocimientos previos sobre entrenamiento?', a: 'No. La biblioteca explica la técnica, los errores frecuentes y las variantes de cada ejercicio.' },
]

export const TIPS = [
  { t: 'Hidratación', d: 'Empieza la sesión bien hidratado y toma agua durante el entrenamiento.' },
  { t: 'Sueño', d: 'Dormir lo suficiente es parte del entrenamiento: ahí se consolida la recuperación.' },
  { t: 'Nutrición pre-entreno', d: 'Una comida ligera con carbohidratos y proteína 1 a 3 horas antes suele funcionar bien.' },
  { t: 'Descansos entre series', d: 'Respeta los descansos indicados. En ejercicios pesados, descansar poco reduce tu rendimiento.' },
  { t: 'Control de la respiración', d: 'Inhala al bajar o preparar el movimiento y exhala en el esfuerzo. No contengas el aire por tiempos largos.' },
  { t: 'Calentamiento', d: 'Dedica unos minutos a movilidad y series de aproximación antes del primer ejercicio pesado.' },
]

export const SUPP_CATEGORIES: { title: string; items: string[] }[] = [
  { title: 'Proteínas y desarrollo muscular', items: ['Proteína en polvo', 'Proteína aislada', 'Caseína', 'Proteína vegetal', 'Ganador de peso'] },
  { title: 'Fuerza, potencia y rendimiento', items: ['Creatina', 'Cafeína', 'Beta-alanina', 'Citrulina', 'Arginina', 'Bicarbonato de sodio'] },
  { title: 'Aminoácidos y recuperación muscular', items: ['BCAA', 'Aminoácidos esenciales', 'Glutamina', 'HMB'] },
  { title: 'Vitaminas', items: ['Vitamina D', 'Vitamina C', 'Vitamina B12', 'Complejo B'] },
  { title: 'Minerales y electrolitos', items: ['Magnesio', 'Zinc', 'Hierro', 'Calcio', 'Electrolitos'] },
  { title: 'Salud general y recuperación', items: ['Omega-3', 'Colágeno', 'Probióticos', 'Fibra soluble', 'Melatonina'] },
  { title: 'Entrenamiento y control de peso', items: ['Preentrenamiento', 'Termogénicos', 'Quemadores de grasa', 'Ácido linoleico conjugado', 'Extracto de té verde', 'Bebidas isotónicas', 'Geles energéticos'] },
]

export const SUPP_FIELDS = ['¿Qué es?', '¿Cómo funciona?', 'Beneficios', '¿Para quién puede ser útil?', 'Forma de consumo', 'Ventajas y desventajas', 'Efectos adversos', 'Contraindicaciones y precauciones', 'Evidencia científica'] as const

export const SUPP_SAFETY = [
  'La información es educativa y no sustituye una consulta médica o nutricional.',
  'No se recomiendan suplementos de forma automática por contratar un plan.',
  'Se consideran contraindicaciones, enfermedades, medicamentos y condiciones individuales.',
  'No se prometen resultados garantizados.',
  'La alimentación es la fuente principal de nutrientes.',
  'Se da prioridad a productos con certificaciones de calidad y pruebas independientes.',
]

/** Las 50 lesiones más comunes. ⚠️ Lista inicial propuesta, pendiente de validar por el entrenador. */
export const INJURIES: { name: string; zone: string }[] = [
  ['Tendinopatía del manguito rotador', 'Hombro'], ['Síndrome de pinzamiento subacromial', 'Hombro'], ['Tendinitis del bíceps (porción larga)', 'Hombro'],
  ['Luxación o subluxación de hombro', 'Hombro'], ['Lesión del labrum', 'Hombro'], ['Epicondilitis lateral (codo de tenista)', 'Codo'],
  ['Epicondilitis medial (codo de golfista)', 'Codo'], ['Tendinopatía del tríceps', 'Codo'], ['Tendinopatía de De Quervain', 'Muñeca'],
  ['Esguince de muñeca', 'Muñeca'], ['Síndrome del túnel carpiano', 'Muñeca'], ['Contractura cervical', 'Cuello'],
  ['Lumbalgia mecánica inespecífica', 'Espalda'], ['Contractura o espasmo lumbar', 'Espalda'], ['Dorsalgia (dolor de espalda media)', 'Espalda'],
  ['Hernia discal (sospecha)', 'Espalda'], ['Ciática o dolor radicular', 'Espalda'], ['Distensión del erector espinal', 'Espalda'],
  ['Distensión de pectoral', 'Torso'], ['Distensión de dorsal ancho', 'Torso'], ['Costalgia o lesión costal', 'Torso'],
  ['Pinzamiento femoroacetabular', 'Cadera'], ['Bursitis trocantérea', 'Cadera'], ['Tendinopatía glútea', 'Cadera'],
  ['Distensión del psoas', 'Cadera'], ['Dolor en la ingle (aductores)', 'Cadera'], ['Distensión de aductores', 'Muslo'],
  ['Distensión de cuádriceps', 'Muslo'], ['Distensión de isquiotibiales', 'Muslo'], ['Síndrome de la banda iliotibial', 'Rodilla'],
  ['Síndrome femoropatelar', 'Rodilla'], ['Tendinopatía rotuliana', 'Rodilla'], ['Tendinopatía del cuádriceps', 'Rodilla'],
  ['Esguince de ligamentos de rodilla', 'Rodilla'], ['Lesión meniscal', 'Rodilla'], ['Enfermedad de Osgood-Schlatter', 'Rodilla'],
  ['Periostitis tibial (shin splints)', 'Pierna'], ['Distensión de gemelos', 'Pierna'], ['Tendinopatía de Aquiles', 'Tobillo'],
  ['Esguince de tobillo', 'Tobillo'], ['Fascitis plantar', 'Pie'], ['Fractura por estrés', 'Pierna / pie'],
  ['Calambres musculares', 'General'], ['Dolor muscular de aparición tardía (agujetas)', 'General'], ['Sobreentrenamiento', 'General'],
  ['Rabdomiólisis por esfuerzo (signos de alarma)', 'General'], ['Desgarro muscular', 'General'], ['Contusión muscular', 'General'],
  ['Hernia inguinal o abdominal (signos)', 'Abdomen'], ['Síncope o mareo por esfuerzo', 'General'],
].map(([name, zone]) => ({ name, zone }))

export const INJURY_DISCLAIMER = 'Información educativa y de primeros pasos. No es un tratamiento definitivo ni sustituye la prescripción médica. Las molestias son una posible consecuencia natural del entrenamiento, pero si el dolor es intenso, progresivo o aparece con otros síntomas, busca valoración profesional.'

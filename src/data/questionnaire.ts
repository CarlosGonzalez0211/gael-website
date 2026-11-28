import type { Answers } from '../types'

export type QType = 'text' | 'number' | 'measure' | 'single' | 'multi' | 'scale' | 'textarea' | 'equipment' | 'loads' | 'zones' | 'zoneDetails' | 'meds' | 'sports' | 'imc'
export interface Opt { v: string; l: string }
export interface Q {
  id: string
  label: string
  type: QType
  options?: Opt[]
  help?: string
  placeholder?: string
  optional?: boolean
  units?: { u: string; factor: number }[] // measure: factor para convertir a unidad canónica (kg / cm)
  min?: number
  max?: number
  showIf?: (a: Answers) => boolean
}
export interface Section { id: string; title: string; intro: string; questions: Q[] }

const o = (...pairs: (string | [string, string])[]): Opt[] => pairs.map(p => (typeof p === 'string' ? { v: p, l: p } : { v: p[0], l: p[1] }))
const yn = o(['no', 'No'], ['si', 'Sí'])
const has = (id: string, v: string) => (a: Answers) => a[id] === v

export const ZONES = ['Cuello', 'Hombro izquierdo', 'Hombro derecho', 'Codo izquierdo', 'Codo derecho', 'Muñeca/mano izquierda', 'Muñeca/mano derecha',
  'Espalda cervical', 'Espalda torácica', 'Espalda lumbar', 'Cadera izquierda', 'Cadera derecha', 'Rodilla izquierda', 'Rodilla derecha',
  'Tobillo/pie izquierdo', 'Tobillo/pie derecho', 'Otra']

export const RED_FLAGS: Opt[] = o(
  ['pecho', 'Dolor en el pecho durante el esfuerzo'], ['desmayo', 'Desmayo o pérdida de conocimiento'],
  ['aire', 'Falta de aire inexplicable o desproporcionada'], ['palpitaciones', 'Palpitaciones importantes asociadas al ejercicio'],
  ['mareos', 'Mareos recurrentes durante el ejercicio'], ['neuro', 'Debilidad o pérdida de sensibilidad de aparición reciente'],
  ['peso', 'Pérdida inexplicable de peso'], ['dolor', 'Dolor intenso o progresivo sin causa conocida'],
  ['hinchazon', 'Hinchazón importante sin causa conocida'], ['otro', 'Otro síntoma que me preocupa'], ['ninguno', 'Ninguno'])

export const CONDITIONS: { group: string; items: Opt[] }[] = [
  { group: 'Cardiovasculares', items: o(['hipertension', 'Hipertensión'], ['cardiaca', 'Enfermedad cardíaca'], ['arritmia', 'Arritmias'], ['cardio-otra', 'Otra condición cardiovascular']) },
  { group: 'Metabólicas y endocrinas', items: o(['dm1', 'Diabetes tipo 1'], ['dm2', 'Diabetes tipo 2'], ['prediabetes', 'Prediabetes'], ['hipotiroidismo', 'Hipotiroidismo'], ['hipertiroidismo', 'Hipertiroidismo'], ['obesidad', 'Obesidad'], ['meta-otra', 'Otra']) },
  { group: 'Respiratorias', items: o(['asma', 'Asma'], ['epoc', 'EPOC'], ['resp-otra', 'Otra enfermedad respiratoria']) },
  { group: 'Musculoesqueléticas', items: o(['artritis', 'Artritis'], ['osteoporosis', 'Osteoporosis / osteopenia'], ['columna', 'Problemas de columna'], ['musculo-otra', 'Otra']) },
  { group: 'Neurológicas', items: o(['epilepsia', 'Epilepsia'], ['esclerosis', 'Esclerosis múltiple'], ['neuro-otra', 'Otra']) },
  { group: 'Renales y hepáticas', items: o(['renal', 'Enfermedad renal'], ['hepatica', 'Enfermedad hepática'], ['rh-otra', 'Otra']) },
  { group: 'Otras', items: o(['tca', 'Trastorno de la alimentación'], ['embarazo', 'Embarazo'], ['otra', 'Otra condición médica']) },
]

export const SECTIONS: Section[] = [
  {
    id: 'personales', title: 'Datos personales', intro: 'Datos base para calcular metabolismo, calorías y cargas de trabajo iniciales.',
    questions: [
      { id: 'nombre', label: 'Nombre completo', type: 'text' },
      { id: 'edad', label: 'Edad', type: 'number', min: 14, max: 90, help: 'Nos ayuda a estimar rangos de esfuerzo y recuperación.' },
      { id: 'sexo', label: 'Sexo', type: 'single', options: o('Hombre', 'Mujer', 'Otro'), help: 'Se usa en las fórmulas de metabolismo y estimación de grasa corporal.' },
      { id: 'pesoKg', label: 'Peso actual', type: 'measure', units: [{ u: 'kg', factor: 1 }, { u: 'lb', factor: 0.45359 }] },
      { id: 'estaturaCm', label: 'Estatura', type: 'measure', units: [{ u: 'cm', factor: 1 }, { u: 'm', factor: 100 }, { u: 'in', factor: 2.54 }] },
      { id: 'imc', label: 'IMC', type: 'imc' },
    ],
  },
  {
    id: 'objetivo', title: 'Objetivo principal', intro: 'Con esto sabemos hacia dónde orientar tu programa.',
    questions: [
      { id: 'objetivo', label: '¿Cuál es tu objetivo principal?', type: 'single', options: o(['hipertrofia', 'Ganar masa muscular (hipertrofia)'], ['grasa', 'Perder grasa / bajar de peso'], ['recomposicion', 'Ganar músculo y perder grasa a la vez (recomposición)'], ['fuerza', 'Mejorar la fuerza y el rendimiento en general'], ['salud', 'Salud y movilidad general']) },
      { id: 'evento', label: '¿Tienes alguna fecha o evento especial en mente?', type: 'text', optional: true, placeholder: 'Boda, competencia, vacaciones…', help: 'Sirve para calibrar la urgencia y el enfoque de la progresión.' },
    ],
  },
  {
    id: 'logistica', title: 'Disponibilidad y logística', intro: 'Para estructurar tu semana y los tiempos de cada sesión.',
    questions: [
      { id: 'dias', label: '¿Cuántos días a la semana vas a entrenar?', type: 'single', options: o('1', '2', '3', '4', '5', '6', '7') },
      { id: 'horario', label: 'Horario', type: 'single', options: o(['manana', 'Mañana'], ['tarde', 'Tarde'], ['noche', 'Noche'], ['flexible', 'Flexible']) },
      { id: 'duracion', label: 'Tiempo por sesión', type: 'single', options: o(['<45', 'Menos de 45 minutos'], ['45-60', '45 minutos a 1 hora'], ['60-90', '1 hora a 1½ horas'], ['90-120', '1½ a 2 horas'], ['>120', 'Más de 2 horas']) },
      { id: 'lugar', label: '¿Dónde vas a entrenar?', type: 'single', options: o(['gimnasio', 'En un gimnasio comercial'], ['casa-sin', 'En casa, sin equipo (peso corporal)'], ['casa-equipo', 'En casa, con equipo básico']) },
      { id: 'equipo', label: '¿Qué equipo tienes en casa?', type: 'equipment', showIf: has('lugar', 'casa-equipo') },
      { id: 'cargas', label: '¿Qué tan pesado es tu equipo?', type: 'loads', showIf: has('lugar', 'casa-equipo'), help: 'Es indispensable saber qué pesos manejas para que la rutina sea ejecutable.' },
      { id: 'espacio', label: '¿Tienes espacio para ejercicios de pie y desplazamientos?', type: 'single', options: o(['si', 'Sí'], ['limitado', 'Limitado'], ['no', 'No']), showIf: a => a.lugar !== 'gimnasio' },
      { id: 'restriccionEspacio', label: '¿Hay alguna restricción en tu espacio?', type: 'multi', options: o(['techo', 'Techo bajo'], ['saltar', 'No puedo saltar'], ['ruido', 'No puedo hacer ruido'], ['desplazar', 'No puedo desplazarme'], ['otra', 'Otra']), optional: true, showIf: a => a.lugar !== 'gimnasio' },
    ],
  },
  {
    id: 'experiencia', title: 'Historial, experiencia y nivel', intro: 'Para saber qué tan complejos pueden ser los ejercicios y qué intensidad es adecuada.',
    questions: [
      { id: 'entrenado', label: '¿Has entrenado anteriormente?', type: 'single', options: o(['nunca', 'Nunca'], ['actual', 'Sí, actualmente'], ['pasado', 'Sí, pero actualmente no entreno']) },
      { id: 'tiempoTotal', label: '¿Cuánto tiempo llevas entrenando en total?', type: 'single', options: o(['<3m', 'Menos de 3 meses'], ['3-6m', '3–6 meses'], ['6-12m', '6–12 meses'], ['1-2a', '1–2 años'], ['2-5a', '2–5 años'], ['>5a', 'Más de 5 años']), showIf: a => a.entrenado && a.entrenado !== 'nunca' },
      { id: 'frecuenciaPrevia', label: '¿Con qué frecuencia has entrenado normalmente?', type: 'single', options: o('1 día/semana', '2 días/semana', '3 días/semana', '4 días/semana', '5 días/semana', '6+ días/semana'), showIf: a => a.entrenado && a.entrenado !== 'nunca' },
      { id: 'tipos', label: '¿Qué tipo de entrenamiento has realizado?', type: 'multi', options: o('Pesas / musculación', 'Calistenia', 'CrossFit / funcional', 'Powerlifting', 'Halterofilia', 'Cardio', 'Deportes', 'Otro'), showIf: a => a.entrenado && a.entrenado !== 'nunca' },
      { id: 'evita', label: '¿Hay algún tipo de ejercicio que NO te guste o prefieras evitar?', type: 'textarea', optional: true, help: 'Así evitamos una rutina técnicamente perfecta que luego no quieras hacer.' },
      { id: 'constancia', label: 'En los últimos 6 meses, ¿qué tan constante has sido?', type: 'single', options: o(['1', 'Muy irregular'], ['2', 'Poco constante'], ['3', 'Moderadamente constante'], ['4', 'Muy constante']) },
      { id: 'autoNivel', label: '¿Cómo calificarías tu experiencia previa entrenando?', type: 'single', options: o(['principiante', 'Principiante'], ['intermedio', 'Intermedio'], ['avanzado', 'Avanzado'], ['nose', 'No estoy seguro']) },
      { id: 'programaPrevio', label: '¿Has seguido un programa de entrenamiento estructurado?', type: 'single', options: yn },
      { id: 'resultados', label: '¿Qué resultados obtuviste?', type: 'multi', options: o('Gané masa muscular', 'Perdí grasa', 'Aumenté fuerza', 'Mejoré rendimiento', 'Mejoré condición física', 'No obtuve resultados'), showIf: has('programaPrevio', 'si') },
      { id: 'funciono', label: '¿Qué crees que funcionó bien y qué no?', type: 'textarea', optional: true, showIf: has('programaPrevio', 'si'), help: 'Nos ayuda a no repetir estrategias que no puedes mantener.' },
      { id: 'familiaridad', label: '¿Qué tan familiarizado estás con estos aspectos?', type: 'scale', help: 'De 1 (nada) a 4 (muy bueno).', options: o(['tecnica', 'Técnica de ejercicios'], ['fallo', 'Entrenar cerca del fallo'], ['rir', 'Manejo de RIR / RPE'], ['progresion', 'Progresión de cargas'], ['grupos', 'Entrenamiento por grupos musculares']) },
    ],
  },
  {
    id: 'salud', title: 'Salud, lesiones y antecedentes', intro: 'Esta sección es importante para tu seguridad. Responde con la mayor sinceridad posible.',
    questions: [
      { id: 'banderas', label: '¿Tienes actualmente alguno de estos síntomas?', type: 'multi', options: RED_FLAGS, help: 'Esta pregunta es obligatoria.' },
      { id: 'tieneCondicion', label: '¿Tienes actualmente alguna enfermedad o condición médica?', type: 'single', options: yn },
      { id: 'condiciones', label: 'Selecciona las que correspondan', type: 'multi', options: CONDITIONS.flatMap(g => g.items), showIf: has('tieneCondicion', 'si') },
      { id: 'condicionControlada', label: '¿Está actualmente controlada por un profesional de la salud?', type: 'single', options: o(['si', 'Sí'], ['no', 'No'], ['nose', 'No estoy seguro']), showIf: has('tieneCondicion', 'si') },
      { id: 'tieneLesion', label: '¿Tienes actualmente alguna lesión o dolor?', type: 'single', options: yn },
      { id: 'zonas', label: '¿Dónde tienes dolor o lesión?', type: 'zones', showIf: has('tieneLesion', 'si') },
      { id: 'detalleZonas', label: 'Cuéntanos más de cada zona', type: 'zoneDetails', showIf: has('tieneLesion', 'si') },
      { id: 'tomaMedicamentos', label: '¿Tomas actualmente algún medicamento de forma regular?', type: 'single', options: yn, help: 'Algunos medicamentos modifican frecuencia cardíaca, presión, glucemia o tolerancia al esfuerzo.' },
      { id: 'medicamentos', label: 'Medicamentos', type: 'meds', showIf: has('tomaMedicamentos', 'si') },
      { id: 'cirugias', label: '¿Has tenido alguna cirugía?', type: 'single', options: yn },
      { id: 'cirugiasDetalle', label: '¿Cuál y cuándo?', type: 'text', showIf: has('cirugias', 'si') },
      { id: 'fracturas', label: '¿Has tenido alguna fractura, luxación o lesión importante?', type: 'single', options: yn },
      { id: 'fracturasDetalle', label: '¿Cuál y cuándo?', type: 'text', showIf: has('fracturas', 'si') },
      { id: 'hospitalizacion', label: '¿Has sido hospitalizado por alguna enfermedad en los últimos años?', type: 'single', options: yn },
      { id: 'hospitalizacionDetalle', label: 'Especifica', type: 'text', showIf: has('hospitalizacion', 'si') },
    ],
  },
  {
    id: 'estilo', title: 'Estilo de vida y nutrición', intro: 'Para ajustar volumen, recuperación y orientación general. Nadie te juzga: es contexto.',
    questions: [
      { id: 'actividad', label: '¿Cómo es tu actividad durante el día?', type: 'single', options: o(['sedentaria', 'Principalmente sedentaria'], ['poco', 'Poco activa'], ['moderada', 'Moderadamente activa'], ['muy', 'Muy activa'], ['fisico', 'Trabajo físicamente demandante']) },
      { id: 'pasos', label: '¿Cuántos pasos das aproximadamente al día?', type: 'single', options: o(['<3k', 'Menos de 3,000'], ['3-5k', '3,000–5,000'], ['5-8k', '5,000–8,000'], ['8-10k', '8,000–10,000'], ['>10k', 'Más de 10,000'], ['nose', 'No lo sé']) },
      { id: 'sueno', label: '¿Cuántas horas duermes normalmente?', type: 'single', options: o(['<5', 'Menos de 5 h'], ['5-6', '5–6 h'], ['6-7', '6–7 h'], ['7-8', '7–8 h'], ['8-9', '8–9 h'], ['>9', 'Más de 9 h']) },
      { id: 'calidadSueno', label: 'Calidad de tu sueño', type: 'single', options: o('1', '2', '3', '4', '5'), help: '1 = muy mala, 5 = excelente.' },
      { id: 'horariosSueno', label: '¿Tus horarios de sueño son regulares?', type: 'single', options: o(['si', 'Sí'], ['no', 'No'], ['variable', 'Variable']) },
      { id: 'estres', label: 'Nivel de estrés habitual', type: 'single', options: o('1', '2', '3', '4', '5'), help: '1 = muy bajo, 5 = muy alto.' },
      { id: 'afectaRecuperacion', label: '¿Tu trabajo o escuela afecta tu recuperación?', type: 'single', options: o(['nada', 'Nada'], ['poco', 'Poco'], ['moderado', 'Moderadamente'], ['mucho', 'Mucho']) },
      { id: 'otraActividad', label: '¿Realizas alguna otra actividad física además del entrenamiento?', type: 'single', options: yn },
      { id: 'deportes', label: 'Tus otras actividades', type: 'sports', showIf: has('otraActividad', 'si') },
      { id: 'diaBajaFatiga', label: '¿Hay algún día en que necesites llegar con la menor fatiga posible?', type: 'text', optional: true, placeholder: 'Ej.: viernes, por un partido el sábado', showIf: has('otraActividad', 'si') },
      { id: 'estrategiaNutricional', label: '¿Sigues alguna estrategia nutricional?', type: 'single', options: o(['no', 'No'], ['flexible', 'Dieta flexible'], ['calorias', 'Conteo de calorías'], ['macros', 'Conteo de macronutrientes'], ['vegetariana', 'Vegetariana'], ['vegana', 'Vegana'], ['otra', 'Otra']) },
      { id: 'restriccionesAlim', label: '¿Tienes restricciones alimentarias?', type: 'multi', options: o('Alergias', 'Intolerancias', 'Preferencias', 'Restricciones culturales o religiosas', 'Alimentos que no consumes'), optional: true },
      { id: 'comidas', label: '¿Cuántas comidas haces normalmente al día?', type: 'single', options: o('1', '2', '3', '4', '5+', 'Variable') },
      { id: 'dificultadDieta', label: '¿Qué tan difícil te resulta mantener una alimentación acorde a tu objetivo?', type: 'single', options: o(['1', 'Poco difícil'], ['2', 'Medianamente difícil'], ['3', 'Muy difícil']), help: 'Esto importa más que intentar una dieta perfecta.' },
      { id: 'agua', label: 'Litros de agua al día (aprox.)', type: 'number', min: 0, max: 8 },
      { id: 'cafeina', label: '¿Consumes bebidas con cafeína habitualmente?', type: 'multi', options: o('No', 'Café', 'Bebidas energéticas', 'Pre-entreno', 'Té', 'Otro'), optional: true },
      { id: 'alcohol', label: '¿Consumes alcohol?', type: 'single', options: o(['no', 'No'], ['oca', 'Ocasionalmente'], ['1-2', '1–2 veces/semana'], ['3+', '3 o más veces/semana']) },
      { id: 'tabaco', label: '¿Consumes tabaco o nicotina?', type: 'single', options: o(['no', 'No'], ['si', 'Sí'], ['oca', 'Ocasionalmente']) },
      { id: 'suplementos', label: '¿Utilizas actualmente suplementos?', type: 'multi', options: o('Ninguno', 'Proteína', 'Creatina', 'Cafeína / pre-entreno', 'Omega-3', 'Vitaminas / minerales', 'Otros'), optional: true },
      { id: 'disposicionCambio', label: '¿Qué tan dispuesto estás a cambiar tu estilo de vida?', type: 'single', options: o('1', '2', '3', '4', '5') },
      { id: 'disposicionPlan', label: '¿Qué tan dispuesto estás a seguir el plan indicado?', type: 'single', options: o(['1', '1 · Poco'], ['2', '2 · Algo'], ['3', '3 · Moderadamente'], ['4', '4 · Mucho'], ['5', '5 · Totalmente']) },
    ],
  },
]

export function isVisible(q: Q, a: Answers) { return !q.showIf || q.showIf(a) }

export function isAnswered(q: Q, a: Answers): boolean {
  if (q.optional) return true
  const v = a[q.id]
  switch (q.type) {
    case 'imc': return true
    case 'equipment': return Array.isArray(v) && v.length > 0
    case 'loads': return true
    case 'zones': return Array.isArray(v) && v.length > 0
    case 'zoneDetails': return true
    case 'meds': return Array.isArray(v) && v.length > 0 && v.every((m: any) => m.nombre)
    case 'sports': return Array.isArray(v) && v.length > 0
    case 'scale': return !!v && (q.options ?? []).every(op => v[op.v])
    case 'multi': return Array.isArray(v) && v.length > 0
    case 'number': return typeof v === 'number' && !Number.isNaN(v)
    case 'measure': return typeof v === 'number' && v > 0
    default: return v !== undefined && v !== ''
  }
}

export function sectionComplete(s: Section, a: Answers) {
  return s.questions.filter(q => isVisible(q, a)).every(q => isAnswered(q, a))
}

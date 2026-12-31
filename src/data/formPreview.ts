import { CONDITIONS, RED_FLAGS, SECTIONS, ZONES } from './questionnaire'
import { EQUIPMENT_GROUPS, EXERCISES } from './exercises'
import type { Answers } from '../types'

export type PreviewPlan = 'plus' | 'premium'
export type PreviewForm = 'registro' | 'inicial' | 'sesion' | 'seguimiento' | 'perfil' | 'calendario' | 'ajuste' | 'objetivos'
export type PreviewKind = 'single' | 'multi' | 'text' | 'textarea' | 'number' | 'date' | 'email' | 'password'
export interface Choice { value: string; label: string; group?: string }
export interface PreviewQuestion {
  id: string
  label: string
  kind: PreviewKind
  choices?: Choice[]
  help?: string
  placeholder?: string
  optional?: boolean
  min?: number
  max?: number
  exclusive?: string[]
  exactSelections?: number
}
export interface FormInfo {
  id: PreviewForm
  title: string
  description: string
  group: 'Inicio' | 'Seguimiento' | 'Herramientas'
  tag: string
}

export const PREVIEW_FORMS: FormInfo[] = [
  { id: 'registro', title: 'Registro y consentimiento', description: 'Datos de acceso y autorización para usar la información.', group: 'Inicio', tag: 'Todos los planes' },
  { id: 'inicial', title: 'Cuestionario inicial', description: 'Información para personalizar el entrenamiento.', group: 'Inicio', tag: 'Plus y Premium' },
  { id: 'sesion', title: 'Registro de sesión', description: 'Peso, repeticiones y notas de cada entrenamiento.', group: 'Seguimiento', tag: 'Plus y Premium' },
  { id: 'seguimiento', title: 'Evaluación periódica', description: 'Revisión del progreso y de las necesidades del cliente.', group: 'Seguimiento', tag: 'Plus y Premium' },
  { id: 'perfil', title: 'Actualizar perfil', description: 'Cambios en la información que ya tiene el entrenador.', group: 'Seguimiento', tag: 'Plus y Premium' },
  { id: 'calendario', title: 'Calendario deportivo', description: 'Actividades, partidos y competencias.', group: 'Herramientas', tag: 'Premium' },
  { id: 'ajuste', title: 'Solicitar un ajuste', description: 'Solicitud de cambio para revisión del entrenador.', group: 'Herramientas', tag: 'Plus y Premium' },
  { id: 'objetivos', title: 'Objetivos por etapas', description: 'Planificación de metas e indicadores de progreso.', group: 'Herramientas', tag: 'Premium' },
]

const choices = (...items: (string | [string, string])[]): Choice[] =>
  items.map(x => typeof x === 'string' ? { value: x, label: x } : { value: x[0], label: x[1] })
const yesNo = choices(['si', 'Sí'], ['no', 'No'])
const q = (id: string, label: string, kind: PreviewKind, extra: Partial<PreviewQuestion> = {}): PreviewQuestion => ({ id, label, kind, ...extra })
const yn = (id: string, label: string, help?: string) => q(id, label, 'single', { choices: yesNo, help })
const text = (id: string, label: string, optional = false) => q(id, label, 'text', { optional })
const multi = (id: string, label: string, options: Choice[], exclusive: string[] = []) =>
  q(id, label, 'multi', { choices: options, exclusive })
const single = (id: string, label: string, options: Choice[]) => q(id, label, 'single', { choices: options })
const selected = (a: Answers, id: string): string[] => Array.isArray(a[id]) ? a[id] : []
const days = choices('Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo')
const exercises = EXERCISES.map(e => ({ value: e.id, label: e.name }))
const objectives = () => ({ ...base('objetivo'), kind: 'multi' as const, label: '¿Cuáles son tus objetivos de entrenamiento?', help: 'Selecciona todos los que correspondan.' })
const equipment = EQUIPMENT_GROUPS.flatMap(g => g.items.map(e => ({ value: e.id, label: e.label, group: g.title })))
const baseQuestions = SECTIONS.flatMap(s => s.questions)
function base(id: string): PreviewQuestion {
  const item = baseQuestions.find(x => x.id === id)!
  const kind = item.type === 'measure' ? 'number' : item.type === 'textarea' ? 'textarea' : item.type as PreviewKind
  return q(id, item.label, kind, {
    choices: item.options?.map(o => ({ value: o.v, label: o.l })),
    help: item.help, placeholder: item.placeholder, optional: item.optional, min: item.min, max: item.max,
  })
}

function activityFields(a: Answers, prefix: string, count: number): PreviewQuestion[] {
  const result: PreviewQuestion[] = []
  for (let i = 0; i < count; i++) {
    const p = `${prefix}-${i}`
    result.push(text(`${p}-nombre`, `¿Qué actividad realizas? · Actividad ${i + 1}`))
    result.push(multi(`${p}-dias`, '¿Qué días la realizas?', days))
    result.push(q(`${p}-hora`, '¿A qué hora suele comenzar cada sesión?', 'text', { placeholder: 'Ej.: 18:00 h' }))
    result.push(q(`${p}-duracion`, '¿Cuánto dura cada sesión? (minutos)', 'number', { min: 1 }))
    result.push(single(`${p}-tipo`, '¿Qué tipo de actividad es?', choices('Entrenamiento', 'Competencia o partido', 'Ambos')))
    result.push(single(`${p}-prioridad`, '¿Qué prioridad tiene para ti?', choices('Recreativa', 'Importante', 'Prioridad alta')))
    if (['Competencia o partido', 'Ambos'].includes(a[`${p}-tipo`])) {
      result.push(q(`${p}-fecha`, '¿Cuándo es la próxima competencia o partido?', 'date', { optional: true }))
    }
  }
  return result
}

function initial(a: Answers): PreviewQuestion[] {
  const out: PreviewQuestion[] = [
    base('nombre'), { ...base('edad'), label: '¿Cuántos años tienes?' }, { ...base('sexo'), optional: true },
    { ...base('pesoKg'), label: '¿Cuál es tu peso actual? (kg)', min: 1 },
    { ...base('estaturaCm'), label: '¿Cuál es tu estatura? (cm)', min: 1 },
    objectives(), yn('tieneEvento', '¿Tienes una fecha o evento importante en mente?'),
  ]
  if (a.tieneEvento === 'si') out.push(text('evento', '¿Qué evento quieres preparar?'), q('fechaEvento', '¿En qué fecha será el evento?', 'date', { optional: true }))
  out.push(base('dias'))
  if (a.dias) out.push({ ...multi('diasSemana', '¿Qué días tienes disponibles?', days), exactSelections: Number(a.dias), help: `Selecciona ${a.dias} días.` })
  out.push(base('horario'), base('duracion'), base('lugar'))
  if (a.lugar === 'casa-equipo') {
    out.push(multi('equipo', '¿Qué equipo tienes en casa?', equipment))
    const eq = selected(a, 'equipo')
    if (eq.includes('mancuernas')) {
      out.push(single('mancuernaTipo', '¿Cómo son tus mancuernas?', choices(['fijo', 'De peso fijo'], ['ajustable', 'Ajustables'])))
      if (a.mancuernaTipo) out.push(q('mancuernaPeso', a.mancuernaTipo === 'fijo' ? '¿Qué pesos tienes disponibles por mancuerna? (kg)' : '¿Cuál es el peso máximo por mancuerna? (kg)', 'text', { placeholder: 'Ej.: 5, 10 y 15 kg' }))
    }
    if (eq.some(x => x === 'barra-olimpica' || x === 'barra-recta')) out.push(q('pesoBarra', '¿Cuánto pesa la barra? (kg)', 'number', { min: 0 }), q('pesoDiscos', '¿Cuántos kg de discos tienes en total?', 'number', { min: 0 }))
    if (eq.includes('kettlebells')) out.push(q('pesoKettlebells', '¿Qué pesos de kettlebells tienes? (kg por pieza)', 'text', { placeholder: 'Ej.: 8 y 16 kg' }))
    if (eq.some(x => ['bandas', 'bandas-tubulares', 'mini-bands'].includes(x))) out.push(multi('resistenciaBandas', '¿Qué resistencias tienen tus bandas?', choices('Ligera', 'Media', 'Pesada', 'No lo sé')))
    if (eq.some(x => ['mancuernas', 'barra-olimpica', 'barra-recta', 'kettlebells', 'discos'].includes(x))) out.push(yn('ajustarCarga', '¿Puedes ajustar la carga?'))
    out.push(base('espacio'), yn('tieneRestriccionEspacio', '¿Hay alguna limitación en tu espacio?'))
    if (a.tieneRestriccionEspacio === 'si') out.push({ ...base('restriccionEspacio'), optional: false })
    if (selected(a, 'restriccionEspacio').includes('otra')) out.push(text('otraRestriccionEspacio', '¿Qué otra limitación tienes?'))
  }
  out.push(base('entrenado'))
  if (a.entrenado && a.entrenado !== 'nunca') {
    out.push(base('tiempoTotal'), base('frecuenciaPrevia'), base('tipos'), base('constancia'), base('autoNivel'), base('programaPrevio'))
    if (a.programaPrevio === 'si') out.push(base('resultados'), { ...base('funciono'), optional: true })
    for (const [id, label] of [['tecnica', 'técnica de ejercicios'], ['fallo', 'entrenar cerca del fallo'], ['rir', 'RIR o RPE'], ['progresion', 'progresión de cargas'], ['grupos', 'entrenar por grupos musculares']]) {
      out.push(single(`familiaridad-${id}`, `¿Qué tan familiarizado estás con ${label}?`, choices('Nada', 'Básico', 'Bueno', 'Muy bueno')))
    }
  }
  out.push({ ...base('evita'), optional: true })
  out.push(yn('consentimientoSalud', '¿Aceptas proporcionar información de salud para personalizar tu entrenamiento?', 'Esta vista es una demostración. Usa información ficticia.'))
  if (a.consentimientoSalud === 'si') {
    out.push(base('banderas'))
    if (selected(a, 'banderas').includes('otro')) out.push(text('otroSintoma', '¿Qué otro síntoma te preocupa?'))
    out.push(base('tieneCondicion'))
    if (a.tieneCondicion === 'si') {
      const conditions: Choice[] = [
        ...CONDITIONS.flatMap(g => g.items.filter(o => !o.v.includes('otra')).map(o => ({
          value: o.v, label: o.l, group: g.group === 'Respiratorias' ? 'Pulmonares y respiratorias' : g.group,
        }))),
        { value: 'otra', label: 'Otra condición médica', group: 'Otras condiciones' },
      ]
      out.push(multi('condiciones', '¿Qué condiciones conoces?', conditions))
      for (const id of selected(a, 'condiciones')) {
        const label = conditions.find(c => c.value === id)?.label ?? id
        if (id === 'otra') out.push(text(`condicion-${id}-texto`, '¿Cuál es la condición médica que deseas comunicar?'))
        out.push(single(`condicion-${id}-control`, `¿Está controlada la condición «${label}»?`, choices('Sí', 'No', 'No estoy seguro')))
        out.push(yn(`condicion-${id}-indicaciones`, `¿Tienes indicaciones profesionales para «${label}»?`))
        if (a[`condicion-${id}-indicaciones`] === 'si') out.push(q(`condicion-${id}-detalle`, '¿Qué indicaciones o restricciones profesionales tienes actualmente?', 'textarea'))
      }
    }
    out.push(base('tieneLesion'))
    if (a.tieneLesion === 'si') {
      out.push(multi('zonas', '¿En qué zonas tienes molestias o lesiones?', choices(...ZONES)))
      for (const zone of selected(a, 'zonas')) {
        const p = `zona-${zone}`
        if (zone === 'Otra') out.push(text(`${p}-nombre`, '¿Qué otra zona es?'))
        out.push(single(`${p}-tiempo`, `¿Desde cuándo tienes molestias en ${zone.toLowerCase()}?`, choices('Menos de 1 semana', '1–4 semanas', '1–3 meses', '3–6 meses', 'Más de 6 meses')))
        out.push(q(`${p}-intensidad`, `¿Qué intensidad tiene la molestia en ${zone.toLowerCase()}?`, 'number', { min: 0, max: 10, help: 'Escala de 0 a 10.' }))
        out.push(q(`${p}-empeora`, '¿Qué movimientos empeoran la molestia en esta zona?', 'textarea', { placeholder: 'Ej.: subir escaleras o hacer sentadillas' }), q(`${p}-tolera`, '¿Qué movimientos puedes realizar sin dolor en esta zona?', 'textarea', { optional: true }))
        out.push(single(`${p}-cuando`, '¿Cuándo aparece la molestia?', choices('Durante el ejercicio', 'Después', 'Ambos', 'Variable')))
        out.push(yn(`${p}-diagnostico`, '¿Tienes un diagnóstico profesional para esta zona?'))
        if (a[`${p}-diagnostico`] === 'si') out.push(text(`${p}-diagnosticoTexto`, '¿Cuál es el diagnóstico profesional para esta zona?'))
      }
    }
    out.push(base('tomaMedicamentos'))
    if (a.tomaMedicamentos === 'si') {
      out.push(single('numMedicamentos', '¿Cuántos medicamentos tomas regularmente?', choices('1', '2', '3', '4', '5')))
      for (let i = 0; i < Number(a.numMedicamentos || 0); i++) {
        out.push(text(`med-${i}-nombre`, `Nombre del medicamento ${i + 1}`),
          q(`med-${i}-dosis`, '¿Qué dosis utilizas por toma?', 'text', { placeholder: 'Ej.: 500 mg por toma' }),
          q(`med-${i}-frecuencia`, '¿Cuántas veces al día o a la semana lo tomas?', 'text', { placeholder: 'Ej.: 2 veces al día' }),
          text(`med-${i}-motivo`, '¿Para qué utilizas este medicamento?'))
      }
    }
    for (const [id, label] of [['cirugias', '¿Has tenido alguna cirugía?'], ['fracturas', '¿Has tenido una fractura, luxación o lesión importante?'], ['hospitalizacion', '¿Has tenido una hospitalización relevante?']]) {
      out.push(yn(id, label))
      if (a[id] === 'si') out.push(q(`${id}-detalle`, '¿Qué ocurrió, en qué mes o año y qué restricciones tienes actualmente?', 'textarea'))
    }
  }
  out.push(base('actividad'), base('pasos'), base('sueno'), base('calidadSueno'), base('horariosSueno'), base('estres'), base('afectaRecuperacion'), base('otraActividad'))
  if (a.otraActividad === 'si') {
    out.push(single('numActividades', '¿Cuántas actividades adicionales realizas?', choices('1', '2', '3', '4')))
    out.push(...activityFields(a, 'deporte', Number(a.numActividades || 0)))
    out.push({ ...base('diaBajaFatiga'), optional: true })
  }
  out.push(base('estrategiaNutricional'))
  if (a.estrategiaNutricional === 'otra') out.push(text('estrategiaOtra', '¿Qué estrategia de alimentación sigues actualmente?'))
  out.push(yn('tieneRestriccionesAlim', '¿Tienes restricciones alimentarias?'))
  if (a.tieneRestriccionesAlim === 'si') out.push({ ...base('restriccionesAlim'), optional: false }, text('restriccionesDetalle', '¿Cuáles son tus restricciones?'))
  out.push(base('comidas'), base('dificultadDieta'), base('agua'), base('cafeina'))
  for (const drink of selected(a, 'cafeina').filter(x => x !== 'No')) {
    if (drink === 'Otro') out.push(text('otraBebidaCafeina', '¿Qué otra bebida con cafeína consumes?'))
    const name = drink === 'Otro' ? 'esa bebida' : drink.toLowerCase()
    out.push(q('cantidadCafeina-' + drink, '¿Cuánto consumes de ' + name + ' al día, aproximadamente?', 'text', {
      optional: true, placeholder: drink === 'Bebidas energéticas' ? 'Ej.: 1 lata de 250 ml al día' : drink === 'Pre-entreno' ? 'Ej.: 1 porción de 10 g al día' : 'Ej.: 2 tazas de 240 ml al día',
      help: 'Indica la cantidad y el tamaño de cada porción. Si no lo consumes a diario, indica cuántas veces por semana.',
    }))
  }
  out.push(base('alcohol'), base('tabaco'), yn('usaSuplementos', '¿Utilizas suplementos actualmente?'))
  if (a.usaSuplementos === 'si') {
    out.push(multi('suplementos', '¿Qué suplementos utilizas?', choices('Proteína', 'Creatina', 'Cafeína / preentreno', 'Omega-3', 'Vitaminas / minerales', 'Otro')))
    for (const s of selected(a, 'suplementos')) out.push(q(`suplemento-${s}`, `¿Cuánto ${s.toLowerCase()} utilizas y con qué frecuencia?`, 'text', {
      optional: true, placeholder: 'Ej.: 5 g una vez al día o 3 veces por semana',
      help: 'Indica la cantidad por toma, su unidad (g, mg, cápsulas o porciones) y la frecuencia.',
    }))
  }
  out.push(base('disposicionCambio'), base('disposicionPlan'))
  return out
}

function followup(a: Answers, plan: PreviewPlan): PreviewQuestion[] {
  const out = [
    single('sensacion', 'Desde tu última evaluación, ¿cómo se han sentido tus entrenamientos?', choices('Muy difíciles', 'Difíciles', 'Adecuados', 'Fáciles', 'Muy fáciles')),
    single('cumplimiento', 'Desde tu última evaluación, ¿cuántas sesiones pudiste completar?', choices('Todas', 'Casi todas', 'Algunas', 'Ninguna')),
    yn('mejora', '¿Has notado mejoras en tu rendimiento?'),
  ]
  if (a.mejora === 'si') out.push(q('mejoraDetalle', '¿Qué mejoras notaste?', 'textarea', { optional: true }))
  out.push(yn('dificultad', '¿Algún ejercicio te resultó difícil?'))
  if (a.dificultad === 'si') out.push(single('ejercicioDificil', '¿Qué ejercicio te resultó difícil?', exercises), q('dificultadDetalle', '¿Qué dificultad tuviste?', 'textarea'))
  out.push(yn('molestia', '¿Tuviste molestias o dolor durante el entrenamiento?'))
  if (a.molestia === 'si') out.push(multi('molestiaZona', '¿En qué zonas?', choices(...ZONES)), q('molestiaDetalle', '¿Cuándo ocurrió y qué sentiste?', 'textarea'))
  for (const [id, label, detail] of [
    ['cambioDisponibilidad', '¿Cambió tu disponibilidad?', '¿Cuál es tu nueva disponibilidad?'],
    ['cambioObjetivo', '¿Cambió tu objetivo?', '¿Cuál es tu nuevo objetivo?'],
    ['cambioEquipo', '¿Cambió tu equipo disponible?', '¿Qué equipo tienes ahora?'],
    ['cambioSalud', '¿Cambió tu estado de salud?', '¿Qué cambio relevante quieres comunicar al entrenador?'],
  ]) {
    out.push(yn(id, label))
    if (a[id] === 'si') out.push(q(`${id}Detalle`, detail, 'textarea'))
  }
  out.push(single('recuperacion', '¿Cómo ha sido tu recuperación?', choices('Muy difícil', 'Difícil', 'Regular', 'Buena', 'Muy buena')))
  if (plan === 'premium') {
    out.push(single('fatiga', '¿Cómo cambió tu nivel de fatiga?', choices('Aumentó', 'Sigue igual', 'Disminuyó')),
      single('suenoCambio', '¿Cómo cambió tu sueño?', choices('Mejoró', 'Sigue igual', 'Empeoró')),
      yn('reorganizar', '¿Necesitas reorganizar alguna sesión?'))
    if (a.reorganizar === 'si') out.push(q('reorganizarDetalle', '¿Qué sesión necesitas reorganizar?', 'textarea'))
    out.push(yn('deporteCambio', '¿Cambió tu calendario deportivo?'))
    if (a.deporteCambio === 'si') out.push(q('deporteCambioDetalle', '¿Qué cambió en tu calendario?', 'textarea'))
  }
  out.push(q('nota', '¿Quieres añadir algo para tu entrenador?', 'textarea', { optional: true }))
  return out
}

export function previewQuestions(form: PreviewForm, a: Answers, plan: PreviewPlan): PreviewQuestion[] {
  switch (form) {
    case 'registro': return [
      text('nombre', '¿Cuál es tu nombre?'), q('correo', '¿Cuál es tu correo electrónico?', 'email'),
      q('password', 'Crea una contraseña de ejemplo', 'password', { help: 'Usa datos ficticios en esta vista previa.' }),
      single('consentimiento', '¿Aceptas el aviso de privacidad y el tratamiento de los datos que decidas proporcionar?', choices(['si', 'Sí, acepto'], ['no', 'No acepto'])),
    ]
    case 'inicial': return initial(a)
    case 'seguimiento': return followup(a, plan)
    case 'sesion': {
      const out = [q('fecha', '¿Qué día entrenaste?', 'date'), single('ejercicio', '¿Qué ejercicio registras?', exercises),
        single('series', '¿Cuántas series realizaste?', choices('1', '2', '3', '4', '5', '6', '7', '8'))]
      for (let i = 0; i < Number(a.series || 0); i++) {
        out.push(q(`serie-${i}-peso`, `Serie ${i + 1} · ¿Qué peso utilizaste? (kg)`, 'number', { min: 0 }),
          q(`serie-${i}-reps`, `Serie ${i + 1} · ¿Cuántas repeticiones hiciste?`, 'number', { min: 1 }))
      }
      out.push(yn('completada', '¿Completaste la sesión?'), q('nota', 'Comentarios de la sesión', 'textarea', { optional: true }))
      return out
    }
    case 'perfil': {
      const out = [multi('cambios', '¿Qué información quieres actualizar?', choices(['objetivo', 'Objetivo'], ['disponibilidad', 'Disponibilidad'], ['equipo', 'Equipo'], ['preferencias', 'Preferencias'], ['salud', 'Salud y restricciones']))]
      for (const id of selected(a, 'cambios')) {
        if (id === 'objetivo') out.push(objectives())
        if (id === 'disponibilidad') out.push(multi('diasSemana', '¿Qué días tienes disponibles ahora?', days), base('duracion'))
        if (id === 'equipo') out.push(base('lugar'), ...(a.lugar === 'casa-equipo' ? [multi('equipo', '¿Qué equipo tienes en casa?', equipment)] : []))
        if (id === 'preferencias') out.push(q('preferencias', '¿Qué preferencias quieres actualizar?', 'textarea'))
        if (id === 'salud') out.push(q('salud', '¿Qué cambio relevante quieres comunicar?', 'textarea', { help: 'Tu entrenador revisará la información antes de ajustar el entrenamiento.' }))
      }
      return out
    }
    case 'calendario': {
      const out = [text('actividad', '¿Qué deporte o actividad quieres registrar?'),
        q('fecha', '¿Qué día es la actividad?', 'date'), q('hora', '¿A qué hora comienza la actividad?', 'text', { placeholder: 'Ej.: 18:00 h' }),
        q('duracion', '¿Cuánto dura? (minutos)', 'number', { min: 1 }),
        single('tipo', '¿Qué tipo de actividad es?', choices('Entrenamiento', 'Competencia o partido', 'Evento especial')),
        single('prioridad', '¿Qué prioridad tiene?', choices('Recreativa', 'Importante', 'Alta')),
        yn('repite', '¿Se repite cada semana?')]
      if (a.repite === 'si') out.push(multi('dias', '¿Qué días se repite?', days))
      return out
    }
    case 'ajuste': {
      const out = [single('tipo', '¿Qué quieres ajustar?', choices('Un ejercicio', 'La distribución semanal', 'Otro aspecto'))]
      if (a.tipo === 'Un ejercicio') out.push(single('ejercicio', '¿Qué ejercicio quieres cambiar?', exercises), yn('alternativa', '¿Tienes una alternativa en mente?'))
      if (a.alternativa === 'si') out.push(text('alternativaTexto', '¿Qué alternativa prefieres?'))
      out.push(q('motivo', '¿Por qué solicitas el ajuste?', 'textarea'))
      return out
    }
    case 'objetivos': return [
      text('objetivo', '¿Cuál es tu objetivo principal?'), text('etapa', '¿Qué quieres trabajar en esta etapa?'),
      q('inicio', '¿Cuándo inicia la etapa?', 'date'), text('indicador', '¿Cómo quieres medir tu progreso?'),
      q('revision', '¿Cuándo quieres revisar la etapa?', 'date'), q('nota', 'Notas para tu entrenador', 'textarea', { optional: true }),
    ]
  }
}

export function validPreviewAnswer(question: PreviewQuestion, value: unknown): boolean {
  if (question.optional && (value === undefined || value === '' || (Array.isArray(value) && !value.length))) return true
  if (question.kind === 'multi') return Array.isArray(value) && value.length > 0 && (question.exactSelections === undefined || value.length === question.exactSelections)
  if (question.kind === 'number') {
    if (value === '' || value === undefined || !Number.isFinite(Number(value))) return false
    return (question.min === undefined || Number(value) >= question.min) && (question.max === undefined || Number(value) <= question.max)
  }
  if (typeof value !== 'string' || !value.trim()) return false
  if (question.kind === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  return true
}

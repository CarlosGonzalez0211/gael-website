import type { Answers, SafetyResult } from '../types'

/**
 * Motor de seguridad (semáforo). Se ejecuta ANTES de generar cualquier rutina.
 *
 * ⚠️ REGLAS PROVISIONALES. El documento indica que las reglas definitivas deben
 * construirse con ACSM + PAR-Q+/ePARmed-X+ + guías clínicas específicas.
 * Aquí se implementa la estructura de la cadena
 *   condición → estado → control → síntomas → tratamiento → restricciones → decisión
 * y no una etiqueta del tipo "diabetes = naranja". El entrenador debe validar y
 * completar estas reglas antes del lanzamiento.
 */

const ZONE_TO_JOINT: [RegExp, string][] = [
  [/hombro/i, 'hombro'], [/codo/i, 'codo'], [/mu[ñn]eca|mano/i, 'muñeca'], [/cuello|cervical/i, 'cuello'],
  [/lumbar|espalda|tor[aá]cica/i, 'lumbar'], [/cadera/i, 'cadera'], [/rodilla/i, 'rodilla'], [/tobillo|pie/i, 'tobillo'],
]

export function jointsFromZones(zones: string[] = []): string[] {
  const out = new Set<string>()
  for (const z of zones) for (const [re, j] of ZONE_TO_JOINT) if (re.test(z)) out.add(j)
  return [...out]
}

const HIGH_RISK_CONDITIONS = new Set(['cardiaca', 'arritmia', 'cardio-otra', 'epoc', 'epilepsia', 'esclerosis', 'renal', 'hepatica', 'dm1'])

export function evaluateSafety(a: Answers): SafetyResult {
  const reasons: string[] = []
  const needsInfo: string[] = []
  let level = 0 // 0 verde, 1 naranja, 2 rojo
  const bump = (n: number, why: string) => { level = Math.max(level, n); reasons.push(why) }

  // 1) Banderas de alarma (obligatorias)
  const flags: string[] = (a.banderas ?? []).filter((f: string) => f !== 'ninguno')
  if (!a.banderas || a.banderas.length === 0) needsInfo.push('No se respondió el cribado de síntomas de alarma.')
  if (flags.length) bump(2, `Síntomas de alarma reportados: ${flags.join(', ')}.`)

  // 2) Condiciones médicas: condición → control → síntomas → tratamiento
  const conds: string[] = a.tieneCondicion === 'si' ? (a.condiciones ?? []) : []
  if (conds.length) {
    const control = a.condicionControlada
    const meds = a.tomaMedicamentos === 'si'
    if (control === 'no') bump(2, 'Condición médica reportada como no controlada por un profesional.')
    else if (control === 'nose') { bump(1, 'No está claro si la condición médica está controlada.'); needsInfo.push('Confirmar si la condición médica está controlada y bajo qué tratamiento.') }
    else {
      const risky = conds.filter(c => HIGH_RISK_CONDITIONS.has(c))
      bump(1, risky.length
        ? 'Condición crónica de mayor riesgo, controlada: requiere revisión del entrenador antes de definir intensidad.'
        : 'Condición crónica conocida y controlada: se adaptan ejercicios, volumen o intensidad.')
      if (meds) reasons.push('Toma medicación que puede modificar la respuesta al esfuerzo.')
    }
    if (conds.includes('embarazo')) { bump(1, 'Embarazo: requiere adaptación específica y revisión del entrenador.'); needsInfo.push('Autorización o indicaciones del médico tratante.') }
    if (conds.includes('tca')) { bump(1, 'Trastorno de la alimentación: requiere revisión del entrenador.'); needsInfo.push('Indicaciones del profesional que le da seguimiento.') }
  }

  // 3) Lesiones y dolor
  const zones: string[] = a.tieneLesion === 'si' ? (a.zonas ?? []) : []
  const details: Record<string, any> = a.detalleZonas ?? {}
  for (const z of zones) {
    const d = details[z] ?? {}
    const intensity = Number(d.intensidad ?? 0)
    const dx = d.diagnostico
    if (intensity >= 8 && dx !== 'si') bump(2, `Dolor severo (${intensity}/10) en ${z} sin diagnóstico médico.`)
    else if (intensity >= 5 && d.tiempo === 'menos1s' && dx !== 'si') bump(2, `Dolor reciente e intenso en ${z} sin evaluar.`)
    else bump(1, `Dolor o lesión en ${z}${dx === 'si' && d.diagnosticoTexto ? ` (${d.diagnosticoTexto})` : ''}: se evitan o sustituyen movimientos que la cargan.`)
    if (dx !== 'si') needsInfo.push(`Diagnóstico médico de ${z}, si existe.`)
  }

  // 4) Antecedentes y medicación
  if (a.tomaMedicamentos === 'si' && level === 0) bump(1, 'Medicación regular reportada.')
  if (a.cirugias === 'si') bump(1, 'Antecedente quirúrgico relevante.')
  if (a.fracturas === 'si' && level === 0) bump(1, 'Antecedente de fractura, luxación o lesión importante.')
  if (a.hospitalizacion === 'si') bump(1, 'Hospitalización reciente: confirmar estado actual.')

  const semaforo = level === 2 ? 'rojo' : level === 1 ? 'naranja' : 'verde'
  if (semaforo === 'verde') reasons.push('Sin síntomas de alarma, condiciones ni limitaciones que requieran precauciones.')
  return { semaforo, reasons, restrictedJoints: jointsFromZones(zones), needsInfo: [...new Set(needsInfo)] }
}

export const SAFETY_COPY = {
  verde: {
    title: 'Puedes generar tu programa',
    body: ['Con base en las respuestas proporcionadas, no identificamos actualmente información que impida generar tu programa de entrenamiento.', 'Tu plan será personalizado de acuerdo con tus objetivos, experiencia, disponibilidad, equipo y características individuales.'],
    important: 'Si durante el entrenamiento aparece dolor nuevo, síntomas inusuales o algún cambio en tu estado de salud, suspende el ejercicio que lo provoque y comunícalo para poder ajustar tu programa.',
  },
  naranja: {
    title: 'Podemos generar tu programa con precauciones',
    body: ['La información que proporcionaste indica que existen condiciones, antecedentes, molestias o limitaciones que debemos considerar antes de establecer tu programa.', 'Esto no significa necesariamente que no puedas entrenar. Tu programa deberá adaptarse a tus características y podrá requerir restricciones en determinados ejercicios, movimientos, intensidades o volúmenes.', 'Antes de comenzar, revisaremos la información disponible y, cuando sea necesario, podremos recomendarte consultar con un profesional de la salud.'],
    important: 'Si tus síntomas empeoran, aparecen nuevos síntomas o presentas dolor importante durante el ejercicio, detén la actividad y busca valoración profesional.',
  },
  rojo: {
    title: 'Tu programa requiere valoración profesional',
    body: ['La información que proporcionaste incluye signos, síntomas, antecedentes o condiciones que requieren una valoración profesional antes de comenzar o continuar con un programa de ejercicio personalizado.', 'Por el momento no generaremos automáticamente tu programa de entrenamiento.', 'Esto no significa que no puedas realizar ejercicio. Significa que, con la información disponible, no es seguro que nuestro sistema determine por sí solo qué tipo, intensidad o volumen de ejercicio es adecuado para ti.', 'Te recomendamos consultar con un profesional de la salud y, una vez que tengas autorización o indicaciones específicas, podremos utilizar esa información para adaptar tu entrenamiento.'],
    important: 'Si presentas síntomas graves o de aparición súbita, busca atención médica de inmediato.',
  },
} as const

import type { Answers, Exercise, Goal, Level, PlannedExercise, PlannedSession, Routine, SafetyResult, SystemScore } from '../types'
import { EXERCISES } from '../data/exercises'
import { jointsFromZones } from './safety'

/**
 * Motor de generación de rutinas (versión local para el prototipo de frontend).
 *
 * En producción el borrador lo generará el servicio de IA; esta implementación
 * determinista sirve para validar la lógica y las pantallas. Reglas aplicadas:
 *  - El NIVEL define la INTENSIDAD (RPE/RIR). No define el número de series.
 *  - El VOLUMEN depende de objetivo, tiempo, recuperación, otros deportes y lesiones.
 *  - Los SPLITS tienen bonificación en el ranking (método principal en la mayoría de casos).
 *  - Ninguna rutina sale como 'aprobada': siempre nace como 'borrador'.
 */

export const SPLIT_BONUS = 6 // configurable por el entrenador (GEN-11)
export const BASE_SETS = 13 // ⚠️ valor base editable, por definir por el entrenador

export const DAY_NAMES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
export const GOAL_LABEL: Record<Goal, string> = {
  hipertrofia: 'Hipertrofia', grasa: 'Pérdida de grasa', recomposicion: 'Recomposición corporal', fuerza: 'Fuerza y rendimiento', salud: 'Salud y movilidad',
}
const LEVELS: Level[] = ['principiante', 'intermedio', 'avanzado']

export interface Profile {
  goal: Goal; level: Level; days: number; minutes: number; location: string
  avail: Set<string>; avoid: string[]; joints: string[]
  heavyEventDays: number[]; sportDays: number[]; recovery: number // 1 (baja) a 5 (alta)
  setsPerMuscle: number; setsNotes: string[]; imc?: number; tdee?: number; semaforo: string
  maxDumbbell?: number
}

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))

export function calcImc(kg?: number, cm?: number) { return kg && cm ? Math.round((kg / ((cm / 100) ** 2)) * 10) / 10 : undefined }
export function calcTdee(a: Answers) {
  const { pesoKg: w, estaturaCm: h, edad: age, sexo } = a
  if (!w || !h || !age) return undefined
  const bmr = 10 * w + 6.25 * h - 5 * age + (sexo === 'Mujer' ? -161 : sexo === 'Hombre' ? 5 : -78)
  const f = ({ sedentaria: 1.2, poco: 1.375, moderada: 1.55, muy: 1.725, fisico: 1.8 } as any)[a.actividad] ?? 1.375
  return Math.round(bmr * f)
}

export function inferLevel(a: Answers): Level {
  const tiempo = ({ '<3m': 0, '3-6m': 1, '6-12m': 2, '1-2a': 3, '2-5a': 4, '>5a': 5 } as any)[a.tiempoTotal] ?? 0
  const fam = a.familiaridad ? Object.values<number>(a.familiaridad) : []
  const famAvg = fam.length ? fam.reduce((x, y) => x + Number(y), 0) / fam.length : 1
  const score = tiempo + (Number(a.constancia ?? 1) - 1) * 0.5 + (famAvg - 1) * 0.7
  let lvl = score < 3.5 ? 0 : score < 7.5 ? 1 : 2
  const self = ({ principiante: 0, intermedio: 1, avanzado: 2 } as any)[a.autoNivel]
  if (self !== undefined) lvl = Math.min(lvl, self) // la intensidad nunca supera lo que el cliente declara
  if (a.entrenado === 'nunca') lvl = 0
  return LEVELS[lvl]
}

export function intensityFor(level: Level, semaforo: string) {
  const base = { principiante: { rpe: '7–8', rir: 3 }, intermedio: { rpe: '8–9', rir: 2 }, avanzado: { rpe: '8–10', rir: 1 } }[level]
  const extra = semaforo === 'naranja' ? 1 : 0
  return { rpe: base.rpe, rir: Math.min(4, base.rir + extra), text: `RPE ${base.rpe}${extra ? ' (reducido por precauciones)' : ''}` }
}

export function buildProfile(a: Answers, safety: SafetyResult): Profile {
  const goal = (a.objetivo ?? 'hipertrofia') as Goal
  const level = inferLevel(a)
  const days = clamp(Number(a.dias ?? 3), 1, 7)
  const minutes = ({ '<45': 40, '45-60': 55, '60-90': 75, '90-120': 105, '>120': 130 } as any)[a.duracion] ?? 60
  const location = a.lugar ?? 'gimnasio'
  const avail = new Set<string>(['peso-corporal'])
  if (location === 'gimnasio') avail.add('gym')
  if (location === 'casa-equipo') (a.equipo ?? []).forEach((e: string) => avail.add(e))
  const sports: any[] = a.otraActividad === 'si' ? (a.deportes ?? []) : []
  const heavyEventDays = [...new Set(sports.filter(s => s.prioridad === 'alta' || s.tipo === 'competencia').flatMap(s => s.dias ?? []))] as number[]
  const sportDays = [...new Set(sports.flatMap(s => s.dias ?? []))] as number[]
  const avoid = String(a.evita ?? '').toLowerCase().split(/[,;\n]/).map(s => s.trim()).filter(s => s.length > 2)

  // Recuperación 1–5
  let rec = 3
  const notes: string[] = []
  const sleep = ({ '<5': -1.5, '5-6': -1, '6-7': -0.25, '7-8': 0.5, '8-9': 0.75, '>9': 0.25 } as any)[a.sueno] ?? 0
  rec += sleep + (Number(a.calidadSueno ?? 3) - 3) * 0.2 - (Number(a.estres ?? 3) - 3) * 0.3
  if (a.actividad === 'fisico') rec -= 0.75
  if (a.pasos === '>10k') rec -= 0.25
  if (a.afectaRecuperacion === 'mucho') rec -= 0.5
  rec -= Math.min(1, sportDays.length * 0.25)
  rec = clamp(Math.round(rec * 10) / 10, 1, 5)

  // Volumen: no depende del nivel (comentario del entrenador)
  let f = 1 + (rec - 3) * 0.08
  if (rec <= 2.5) notes.push('Recuperación limitada (sueño, estrés o carga externa): volumen reducido.')
  if (minutes <= 45) { f -= 0.1; notes.push('Sesiones cortas: volumen reducido.') }
  if (goal === 'hipertrofia') f += 0.08
  if (goal === 'salud') f -= 0.15
  if (goal === 'fuerza') f -= 0.05
  if (sportDays.length >= 2) { f -= 0.08; notes.push('Otros deportes durante la semana: volumen moderado.') }
  if (safety.semaforo === 'naranja') { f -= 0.1; notes.push('Precauciones de seguridad: volumen moderado.') }
  const setsPerMuscle = clamp(Math.round(BASE_SETS * f), 8, 18)

  const maxDumbbell = Number(a.cargas?.mancuernaMax) || undefined
  return { goal, level, days, minutes, location, avail, avoid, joints: safety.restrictedJoints.length ? safety.restrictedJoints : jointsFromZones(a.zonas), heavyEventDays, sportDays, recovery: rec, setsPerMuscle, setsNotes: notes, imc: calcImc(a.pesoKg, a.estaturaCm), tdee: calcTdee(a), semaforo: safety.semaforo, maxDumbbell }
}

/* ───────────────────────── Sistemas ───────────────────────── */

type Base = 'full' | 'upperlower' | 'torsopierna' | 'ppl' | 'pushpull' | 'bro' | 'circuit'
interface Sys {
  id: string; name: string; kind: 'split' | 'full' | 'mod'; base: Base; days: [number, number]; ideal: number
  goals: Record<Goal, number>; demand: number; minLevel: number; minutes: number
  esp?: boolean; strength?: boolean; calis?: boolean; concurrent?: boolean; sport?: boolean
  when: string
}
const G = (h: number, g: number, r: number, f: number, s: number): Record<Goal, number> => ({ hipertrofia: h, grasa: g, recomposicion: r, fuerza: f, salud: s })

export const SYSTEMS: Sys[] = [
  { id: 'upper-lower', name: 'Upper / Lower', kind: 'split', base: 'upperlower', days: [3, 5], ideal: 4, goals: G(95, 80, 90, 90, 75), demand: 3, minLevel: 0, minutes: 65, when: 'Distribución equilibrada con buena frecuencia por músculo.' },
  { id: 'torso-pierna', name: 'Torso / Pierna', kind: 'split', base: 'torsopierna', days: [3, 5], ideal: 4, goals: G(92, 78, 88, 85, 72), demand: 3, minLevel: 0, minutes: 65, when: 'Distribuye el volumen entre torso y pierna.' },
  { id: 'ppl', name: 'Push / Pull / Legs', kind: 'split', base: 'ppl', days: [3, 6], ideal: 5, goals: G(95, 75, 85, 70, 60), demand: 4, minLevel: 1, minutes: 60, when: 'Mayor disponibilidad y volumen; requiere buena recuperación.' },
  { id: 'push-pull', name: 'Push / Pull', kind: 'split', base: 'pushpull', days: [2, 5], ideal: 4, goals: G(80, 75, 78, 70, 70), demand: 3, minLevel: 0, minutes: 60, when: 'Rutinas sencillas con énfasis en empuje y tracción.' },
  { id: 'bro', name: 'Split por grupo muscular (Bro Split)', kind: 'split', base: 'bro', days: [4, 6], ideal: 5, goals: G(88, 60, 70, 50, 45), demand: 4, minLevel: 1, minutes: 70, when: 'Alta disponibilidad y preferencia por sesiones especializadas.' },
  { id: 'hibrido', name: 'Híbrido (Upper / Lower + PPL)', kind: 'split', base: 'upperlower', days: [3, 6], ideal: 5, goals: G(85, 75, 82, 75, 65), demand: 4, minLevel: 1, minutes: 65, when: 'Cuando ningún sistema puro encaja perfectamente.' },
  { id: 'ul-esp', name: 'Upper / Lower + especialización', kind: 'split', base: 'upperlower', days: [3, 5], ideal: 4, goals: G(90, 60, 75, 55, 40), demand: 4, minLevel: 1, minutes: 70, esp: true, when: 'Distribución general más un músculo prioritario.' },
  { id: 'ppl-esp', name: 'PPL + especialización', kind: 'split', base: 'ppl', days: [4, 6], ideal: 5, goals: G(88, 55, 70, 50, 35), demand: 5, minLevel: 1, minutes: 70, esp: true, when: 'Alta frecuencia con prioridad muscular y buena recuperación.' },
  { id: 'full-body', name: 'Full Body', kind: 'full', base: 'full', days: [2, 4], ideal: 3, goals: G(78, 88, 85, 80, 90), demand: 2, minLevel: 0, minutes: 70, when: 'Pocos días, principiantes o alta frecuencia por músculo.' },
  { id: 'full-esp', name: 'Full Body + especialización', kind: 'full', base: 'full', days: [2, 4], ideal: 3, goals: G(80, 65, 72, 65, 50), demand: 3, minLevel: 1, minutes: 75, esp: true, when: 'Pocos días con prioridad en una zona.' },
  { id: 'concurrente', name: 'Concurrente (fuerza + hipertrofia + deporte)', kind: 'mod', base: 'upperlower', days: [3, 6], ideal: 4, goals: G(70, 75, 75, 80, 70), demand: 3, minLevel: 1, minutes: 60, concurrent: true, when: 'Gimnasio combinado con otro deporte importante.' },
  { id: 'fuerza', name: 'Orientado a fuerza', kind: 'mod', base: 'upperlower', days: [2, 5], ideal: 4, goals: G(60, 40, 50, 100, 55), demand: 4, minLevel: 1, minutes: 75, strength: true, when: 'Objetivo principal: fuerza.' },
  { id: 'calistenia', name: 'Calistenia', kind: 'mod', base: 'ppl', days: [2, 6], ideal: 4, goals: G(65, 70, 70, 65, 80), demand: 3, minLevel: 0, minutes: 55, calis: true, when: 'Poco equipamiento o preferencia por calistenia.' },
  { id: 'circuitos', name: 'Circuitos / estaciones', kind: 'mod', base: 'circuit', days: [2, 5], ideal: 3, goals: G(40, 90, 70, 35, 85), demand: 2, minLevel: 0, minutes: 45, when: 'Condicionamiento, sesiones dinámicas o poco tiempo.' },
  { id: 'deporte', name: 'Orientado a deporte', kind: 'mod', base: 'full', days: [2, 5], ideal: 3, goals: G(45, 60, 55, 70, 80), demand: 2, minLevel: 0, minutes: 55, sport: true, when: 'El deporte tiene prioridad y hay competencias en el calendario.' },
]

function coverage(p: Profile): number {
  const muscles = ['pecho', 'espalda', 'hombros', 'bíceps', 'tríceps', 'cuádriceps', 'posterior', 'core']
  const ok = muscles.filter(m => candidates(m, p, 'avanzado').length >= 2).length
  return ok / muscles.length
}

export function scoreSystems(p: Profile, a: Answers): SystemScore[] {
  const cov = coverage(p)
  const pref = String(a.evita ?? '').toLowerCase()
  return SYSTEMS.map(s => {
    const good: string[] = []; const bad: string[] = []
    const rate = (label: string, v: number, goodTxt: string, badTxt: string) => { if (v >= 85) good.push(goodTxt); if (v <= 50) bad.push(badTxt); return v * 0 + v }

    const dOut = p.days < s.days[0] ? s.days[0] - p.days : p.days > s.days[1] ? p.days - s.days[1] : 0
    const days = rate('días', clamp(dOut ? 100 - dOut * 30 : 100 - Math.abs(p.days - s.ideal) * 7, 0, 100), `Se ajusta a tus ${p.days} días`, `Pensado para ${s.days[0]}–${s.days[1]} días y tienes ${p.days}`)
    const goal = rate('objetivo', s.goals[p.goal], `Muy compatible con tu objetivo (${GOAL_LABEL[p.goal].toLowerCase()})`, `Poco orientado a tu objetivo`)
    let equip = s.calis ? (p.location === 'casa-sin' || p.avail.has('dominadas') ? 100 : p.location === 'gimnasio' ? 60 : 70) : clamp(cov * 100, 0, 100)
    equip = rate('equipo', equip, 'Tu equipo es suficiente para este sistema', 'Tu equipo limita este sistema')
    const mDiff = Math.abs(p.minutes - s.minutes)
    const time = rate('tiempo', clamp(100 - Math.max(0, (s.minutes - p.minutes)) * 2.2 - Math.max(0, mDiff - 25) * 0.4, 0, 100), `Cabe en tus ~${p.minutes} min por sesión`, `Sus sesiones suelen ser más largas que tu tiempo disponible`)
    const rec = rate('recuperación', clamp(100 - Math.max(0, s.demand - p.recovery) * 28, 20, 100), 'Exige una recuperación acorde a la tuya', 'Su demanda supera tu recuperación estimada')
    const exp = rate('experiencia', LEVELS.indexOf(p.level) >= s.minLevel ? 100 : 55, 'Adecuado para tu experiencia', 'Requiere más experiencia')
    let sport = 80
    if (p.heavyEventDays.length || p.sportDays.length >= 2) {
      sport = s.sport || s.concurrent ? 100 : s.base === 'full' || s.base === 'circuit' ? 85 : s.base === 'ppl' || s.base === 'bro' ? 50 : 70
      if (s.demand >= 4) sport -= 15
    }
    sport = rate('deporte', clamp(sport, 0, 100), 'Compatible con tus deportes y competencias', 'Choca con la carga de tus otros deportes')
    const prefScore = rate('preferencias', (/full ?body/.test(pref) && s.kind === 'full') || (/split|bro/.test(pref) && s.id === 'bro') ? 30 : 85, 'Respeta tus preferencias', 'Incluye algo que dijiste querer evitar')
    const inj = p.joints.length ? (s.strength ? 55 : s.calis && p.joints.some(j => ['hombro', 'muñeca', 'codo'].includes(j)) ? 50 : 85) : 100
    rate('lesiones', inj, '', 'Menos compatible con tus restricciones')

    // Pesos del documento: lesiones crítica; objetivo, disponibilidad, equipo, deporte, tiempo muy altos; resto altos/medios
    const w = { days: 18, goal: 16, equip: 14, time: 10, rec: 9, exp: 8, sport: 10, pref: 4, inj: 11 }
    const sum = w.days + w.goal + w.equip + w.time + w.rec + w.exp + w.sport + w.pref + w.inj
    let score = (days * w.days + goal * w.goal + equip * w.equip + time * w.time + rec * w.rec + exp * w.exp + sport * w.sport + prefScore * w.pref + inj * w.inj) / sum
    if (s.kind === 'split') { score += SPLIT_BONUS; good.push('Método base: los splits son la opción principal en la mayoría de los casos') }
    if (s.esp && p.level === 'principiante') score -= 8
    if (dOut > 0) score = Math.min(score, 72)
    return { id: s.id, name: s.name, score: Math.round(clamp(score * 0.9, 0, 100)), reasons: good.filter(Boolean), penalties: bad }
  }).sort((x, y) => y.score - x.score)
}

/* ───────────────────────── Plantillas de sesión ───────────────────────── */

const PUSH = ['pecho', 'hombros', 'tríceps']; const PULL = ['espalda', 'bíceps']; const LEGS = ['cuádriceps', 'posterior', 'pantorrillas']
const UPPER = ['pecho', 'espalda', 'hombros', 'bíceps', 'tríceps']; const LOWER = ['cuádriceps', 'posterior', 'pantorrillas', 'core']
type Tpl = { name: string; muscles: string[] }

function templates(base: Base, n: number, torso = false): Tpl[] {
  const U = { name: torso ? 'Torso' : 'Upper', muscles: UPPER }; const L = { name: torso ? 'Pierna' : 'Lower', muscles: LOWER }
  switch (base) {
    case 'upperlower': case 'torsopierna': {
      const seq = [U, L, U, L, U, L]
      if (n === 1) return [{ name: 'Cuerpo completo', muscles: [...UPPER, 'cuádriceps', 'posterior', 'core'] }]
      return seq.slice(0, Math.min(n, 6)).map((t, i) => ({ ...t, name: `${t.name} ${Math.floor(i / 2) + 1}` }))
    }
    case 'ppl': {
      const seq: Tpl[] = [{ name: 'Push', muscles: PUSH }, { name: 'Pull', muscles: [...PULL, 'core'] }, { name: 'Legs', muscles: LEGS }]
      return Array.from({ length: Math.min(n, 6) }, (_, i) => ({ ...seq[i % 3], name: `${seq[i % 3].name} ${Math.floor(i / 3) + 1}` }))
    }
    case 'pushpull': {
      const seq: Tpl[] = [{ name: 'Push', muscles: PUSH }, { name: 'Pull', muscles: [...PULL, 'core'] }, { name: 'Piernas', muscles: LEGS }, { name: 'Push', muscles: PUSH }, { name: 'Pull', muscles: [...PULL, 'core'] }]
      return seq.slice(0, Math.min(n, 5)).map((t, i) => ({ ...t, name: `${t.name} ${i < 3 ? 1 : 2}` }))
    }
    case 'bro': {
      const all: Tpl[] = n >= 5
        ? [{ name: 'Pecho', muscles: ['pecho', 'core'] }, { name: 'Espalda', muscles: ['espalda'] }, { name: 'Hombros', muscles: ['hombros', 'core'] }, { name: 'Piernas', muscles: ['cuádriceps', 'posterior', 'pantorrillas'] }, { name: 'Brazos', muscles: ['bíceps', 'tríceps'] }, { name: 'Piernas 2', muscles: ['posterior', 'cuádriceps', 'pantorrillas'] }]
        : n === 4
          ? [{ name: 'Pecho y tríceps', muscles: ['pecho', 'tríceps'] }, { name: 'Espalda y bíceps', muscles: ['espalda', 'bíceps'] }, { name: 'Piernas', muscles: LEGS }, { name: 'Hombros y core', muscles: ['hombros', 'core'] }]
          : [{ name: 'Pecho y tríceps', muscles: ['pecho', 'tríceps', 'hombros'] }, { name: 'Espalda y bíceps', muscles: ['espalda', 'bíceps', 'core'] }, { name: 'Piernas', muscles: LEGS }]
      return all.slice(0, Math.min(n, 6))
    }
    case 'circuit': return Array.from({ length: n }, (_, i) => ({ name: `Circuito ${String.fromCharCode(65 + (i % 2))}`, muscles: i % 2 ? ['espalda', 'bíceps', 'posterior', 'core', 'hombros'] : ['pecho', 'cuádriceps', 'tríceps', 'core', 'pantorrillas'] }))
    default: { // full
      const A: Tpl = { name: 'Full Body A', muscles: ['pecho', 'espalda', 'cuádriceps', 'hombros', 'core'] }
      const B: Tpl = { name: 'Full Body B', muscles: ['pecho', 'espalda', 'posterior', 'bíceps', 'tríceps', 'pantorrillas'] }
      return Array.from({ length: Math.max(1, Math.min(n, 4)) }, (_, i) => (i % 2 ? B : A)).map((t, i) => ({ ...t, name: `Full Body ${String.fromCharCode(65 + (i % 2))}${i > 1 ? ' 2' : ''}` }))
    }
  }
}

const PATTERN: Record<number, number[]> = { 1: [2], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] }

function assignDays(tpls: Tpl[], p: Profile): number[] {
  let days = [...(PATTERN[tpls.length] ?? PATTERN[3])]
  const blocked = new Set(p.heavyEventDays)
  days = days.map(d => {
    if (!blocked.has(d)) return d
    for (let k = 1; k < 7; k++) for (const c of [d - k, d + k]) { const cc = (c + 7) % 7; if (!days.includes(cc) && !blocked.has(cc)) return cc }
    return d
  }).sort((a, b) => a - b)
  // no entrenar pierna el día previo a un evento de alta demanda
  for (let i = 0; i < tpls.length; i++) {
    if (tpls[i].muscles.includes('cuádriceps') && blocked.has((days[i] + 1) % 7)) {
      const j = tpls.findIndex(t => !t.muscles.includes('cuádriceps'))
      if (j >= 0) [tpls[i], tpls[j]] = [tpls[j], tpls[i]]
    }
  }
  return days
}

/* ───────────────────────── Selección de ejercicios ───────────────────────── */

function isAvailable(e: Exercise, p: Profile) { return e.equip.some(q => p.avail.has(q)) }

export function candidates(muscle: string, p: Profile, level: Level, opts: { ignoreInjury?: boolean; avoid?: string[]; calis?: boolean } = {}) {
  const avoid = [...p.avoid, ...(opts.avoid ?? [])]
  return EXERCISES.filter(e => e.primary === muscle && isAvailable(e, p) && LEVELS.indexOf(e.minLevel) <= LEVELS.indexOf(level)
    && !avoid.some(w => e.name.toLowerCase().includes(w))
    && (opts.ignoreInjury || !e.stress.some(j => p.joints.includes(j)))
    && (!opts.calis || e.equip.includes('peso-corporal') || e.equip.includes('dominadas') || e.equip.includes('trx')))
}

const COMPOUND = /sentadilla|empuje|tracción|bisagra|extensión de cadera/

export interface BuildOpts { systemId?: string; setsDelta?: number; avoid?: string[]; version?: number; reviewDays?: number }

export function generateRoutine(a: Answers, safety: SafetyResult, opts: BuildOpts = {}): Routine {
  const p = buildProfile(a, safety)
  const ranking = scoreSystems(p, a)
  const chosen = SYSTEMS.find(s => s.id === (opts.systemId ?? ranking[0].id)) ?? SYSTEMS[0]
  const setsPerMuscle = clamp(p.setsPerMuscle + (opts.setsDelta ?? 0), 6, 20)
  const intensity = intensityFor(p.level, p.semaforo)
  const tpls = templates(chosen.base, clamp(p.days, 1, 7), chosen.base === 'torsopierna')
  const days = assignDays(tpls, p)
  const freq: Record<string, number> = {}
  tpls.forEach(t => t.muscles.forEach(m => (freq[m] = (freq[m] ?? 0) + 1)))
  const maxEx = p.minutes <= 45 ? 5 : p.minutes <= 60 ? 6 : p.minutes <= 90 ? 8 : 10
  const substitutions: string[] = []
  const lastUsed: Record<string, string[]> = {}
  const espMuscle = chosen.esp ? pickPriority(a) : undefined

  const sessions: PlannedSession[] = tpls.map((t, si) => {
    const exs: PlannedExercise[] = []
    for (const m of t.muscles) {
      let weekly = setsPerMuscle * (m === 'core' || m === 'pantorrillas' ? 0.5 : 1)
      if (espMuscle && m === espMuscle) weekly *= 1.25
      if (chosen.concurrent) weekly *= 0.85
      let perSession = Math.max(2, Math.round(weekly / (freq[m] ?? 1)))
      const pool = candidates(m, p, p.level, { avoid: opts.avoid, calis: chosen.calis })
      const full = candidates(m, p, p.level, { ignoreInjury: true, avoid: opts.avoid, calis: chosen.calis })
      for (const blocked of full.filter(e => !pool.includes(e)).slice(0, 1)) {
        const alt = pool[0]
        const msg = alt ? `${blocked.name} → ${alt.name} (restricción: ${blocked.stress.filter(j => p.joints.includes(j)).join(', ')})` : `${blocked.name} omitido (restricción: ${blocked.stress.filter(j => p.joints.includes(j)).join(', ')})`
        if (!substitutions.includes(msg)) substitutions.push(msg)
      }
      if (!pool.length) { substitutions.push(`Sin ejercicio compatible para ${m} con tu equipo/restricciones: revisar manualmente.`); continue }
      const nEx = Math.min(3, Math.max(1, Math.ceil(perSession / 3)), pool.length)
      const prev = lastUsed[m] ?? []
      const lvl = LEVELS.indexOf(p.level)
      const rank = (e: Exercise) => Math.abs(LEVELS.indexOf(e.minLevel) - lvl) // prefiere ejercicios acordes al nivel
      const ordered = [...pool].sort((x, y) => Number(prev.includes(x.id)) - Number(prev.includes(y.id)) || rank(x) - rank(y))
      const pick: Exercise[] = []
      for (const e of ordered) if (pick.length < nEx && !pick.some(q => q.pattern === e.pattern)) pick.push(e)
      for (const e of ordered) if (pick.length < nEx && !pick.includes(e)) pick.push(e)
      lastUsed[m] = pick.map(e => e.id)
      pick.forEach((e, i) => {
        const sets = clamp(Math.round(perSession / pick.length) + (i === 0 && perSession % pick.length ? 1 : 0), 2, 5)
        exs.push(plan(e, sets, p, intensity, chosen, i === 0))
      })
    }
    // límite por tiempo: conserva compuestos primero
    exs.sort((x, y) => Number(COMPOUND.test(exOf(y.exerciseId).pattern)) - Number(COMPOUND.test(exOf(x.exerciseId).pattern)))
    const trimmed = exs.slice(0, maxEx)
    const joints = p.joints.length ? ` Movilidad específica de ${p.joints.join(', ')}.` : ''
    return {
      name: t.name, day: days[si], muscles: t.muscles,
      warmup: `5 min de cardio suave + movilidad dinámica.${joints} 2 series de aproximación en el primer ejercicio.`,
      exercises: trimmed,
      cardio: cardioFor(p, si),
    }
  })

  sessions.sort((x, y) => x.day - y.day)
  const seen: Record<string, number> = {}
  const totals: Record<string, number> = {}
  const stem = (n: string) => n.replace(/ \d+$/, '')
  sessions.forEach(x => (totals[stem(x.name)] = (totals[stem(x.name)] ?? 0) + 1))
  sessions.forEach(x => { const k = stem(x.name); seen[k] = (seen[k] ?? 0) + 1; if (totals[k] > 1) x.name = `${k} ${seen[k]}`; else x.name = k })

  const progression = chosen.strength
    ? 'Progresión lineal por carga: cuando completes todas las series en el rango alto con la intensidad objetivo, sube 2–5% la carga.'
    : 'Doble progresión: sube repeticiones dentro del rango; al completar el rango alto en todas las series con el RIR objetivo, sube 2–5% la carga.'
    + (p.maxDumbbell ? ` Tu carga máxima por mancuerna es ${p.maxDumbbell} kg: al alcanzarla, progresa con repeticiones, tempo o series.` : '')

  const today = new Date()
  const review = new Date(today.getTime() + (opts.reviewDays ?? 28) * 86400000)
  return {
    id: `r_${Math.random().toString(36).slice(2, 9)}`, name: `${GOAL_LABEL[p.goal]} · ${chosen.name}`, goal: p.goal, systemId: chosen.id, systemName: chosen.name,
    level: p.level, intensity: intensity.text, setsPerMuscle, sessions, ranking, substitutions, status: 'borrador', version: opts.version ?? 1,
    createdAt: today.toISOString(), reviewDate: review.toISOString(), progression,
  }
}

const byId = new Map(EXERCISES.map(e => [e.id, e]))
const exOf = (id: string) => byId.get(id)!
export const getExercise = (id: string) => byId.get(id)

function pickPriority(a: Answers): string | undefined {
  const t = `${a.evento ?? ''} ${a.funciono ?? ''}`.toLowerCase()
  return (['pecho', 'espalda', 'hombros', 'bíceps', 'tríceps', 'cuádriceps', 'posterior'].find(m => t.includes(m))) ?? 'hombros'
}

function plan(e: Exercise, sets: number, p: Profile, intensity: ReturnType<typeof intensityFor>, s: Sys, first: boolean): PlannedExercise {
  const compound = COMPOUND.test(e.pattern)
  let reps = '8–12'
  if (p.goal === 'fuerza' || s.strength) reps = compound ? '3–6' : '8–12'
  else if (p.goal === 'hipertrofia') reps = compound ? '6–10' : '10–15'
  else if (p.goal === 'grasa' || p.goal === 'recomposicion') reps = compound ? '8–12' : '12–15'
  else if (p.goal === 'salud') reps = '10–15'
  if (e.primary === 'core') reps = e.id === 'plancha' ? '30–45 s' : '10–15'
  if (s.base === 'circuit') reps = '12–15'
  const rir = clamp(intensity.rir - (compound ? 0 : p.level === 'principiante' ? 1 : 1), 0, 4)
  const restSec = s.base === 'circuit' ? 45 : (p.goal === 'fuerza' || s.strength) && compound ? 150 : compound ? 120 : 75
  return { exerciseId: e.id, sets, reps, rir, restSec, note: first && compound ? 'Ejercicio principal del grupo' : undefined }
}

function cardioFor(p: Profile, i: number): string | undefined {
  if (p.goal === 'grasa' && i % 2 === 0) return '15–20 min de cardio de intensidad baja a moderada al final de la sesión.'
  if (p.goal === 'recomposicion' && i % 2 === 0) return '10–15 min de cardio moderado al final de la sesión.'
  if (p.goal === 'salud') return '10 min de caminata o cardio suave al final.'
  return undefined
}

/** Interpreta instrucciones simples del entrenador (simulación local de "pedirle cambios a la IA"). */
export function parseInstruction(text: string): Pick<BuildOpts, 'setsDelta' | 'avoid'> {
  const t = text.toLowerCase()
  const avoid = [...t.matchAll(/sin ([a-záéíóúñ ]{3,30})/g)].map(m => m[1].trim())
  const setsDelta = /menos volumen|reducir volumen/.test(t) ? -2 : /más volumen|mas volumen|aumentar volumen/.test(t) ? 2 : 0
  return { setsDelta, avoid }
}

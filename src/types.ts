export type Plan = 'free' | 'plus' | 'premium'
export type Semaforo = 'verde' | 'naranja' | 'rojo'
export type Level = 'principiante' | 'intermedio' | 'avanzado'
export type ClientStatus = 'nuevo' | 'activo' | 'vencido' | 'suspendido'
export type RoutineStatus = 'borrador' | 'aprobada' | 'archivada'
export type Goal = 'hipertrofia' | 'grasa' | 'recomposicion' | 'fuerza' | 'salud'

/** Respuestas del cuestionario. Claves libres definidas en data/questionnaire.ts */
export type Answers = Record<string, any>

export interface SafetyResult {
  semaforo: Semaforo
  reasons: string[]
  restrictedJoints: string[]
  needsInfo: string[]
}

export interface Exercise {
  id: string
  name: string
  primary: string
  secondary: string[]
  equip: string[] // any-of; 'peso-corporal' siempre disponible
  minLevel: Level
  stress: string[] // articulaciones que cargan (para sustitución por lesión)
  pattern: string
  how: string
  mistakes: string[]
  variants: string[]
}

export interface PlannedExercise {
  exerciseId: string
  sets: number
  reps: string
  rir: number
  restSec: number
  note?: string
}

export interface PlannedSession {
  name: string
  day: number // 0 = lunes
  muscles: string[]
  warmup: string
  exercises: PlannedExercise[]
  cardio?: string
}

export interface SystemScore {
  id: string
  name: string
  score: number
  reasons: string[]
  penalties: string[]
}

export interface Routine {
  id: string
  name: string
  goal: Goal
  systemId: string
  systemName: string
  level: Level
  intensity: string
  setsPerMuscle: number
  sessions: PlannedSession[]
  ranking: SystemScore[]
  substitutions: string[]
  status: RoutineStatus
  version: number
  createdAt: string
  approvedAt?: string
  reviewDate: string
  progression: string
}

export interface SetLog { weight?: number; reps?: number }
export interface SessionLog {
  id: string
  date: string
  sessionName: string
  routineVersion: number
  sets: Record<string, SetLog[]> // exerciseId -> sets
  completed: boolean
}

export interface Measure { date: string; weightKg: number; waistCm?: number; chestCm?: number; armCm?: number; hipCm?: number }

export interface Evaluation {
  id: string
  date: string
  feeling: number
  completedSessions: 'todas' | 'casi' | 'pocas'
  improved: boolean
  difficulties: string
  pain: boolean
  painDetail: string
  availabilityChanged: boolean
  goalChange: boolean
}

export interface Note { id: string; date: string; text: string }
export interface Notice { id: string; date: string; text: string; read: boolean; from: 'entrenador' | 'sistema' }
export interface Payment { id: string; date: string; amount: number; concept: string; status: 'pagado' | 'pendiente' }
export interface TicketMessage { from: 'cliente' | 'entrenador'; date: string; text: string }
export interface Ticket { id: string; subject: string; status: 'abierto' | 'cerrado'; date: string; messages: TicketMessage[] }
export interface AiSuggestion { id: string; date: string; reason: string; dismissed: boolean }

export interface Client {
  id: string
  name: string
  email: string
  plan: Plan
  status: ClientStatus
  registeredAt: string
  renewalAt?: string
  answers?: Answers
  safety?: SafetyResult
  redDecision?: 'pendiente' | 'autorizado' | 'info' | 'restringido' | 'pausado'
  infoRequest?: string
  draft?: Routine
  routine?: Routine
  history: Routine[]
  notes: Note[]
  logs: SessionLog[]
  measures: Measure[]
  evaluations: Evaluation[]
  notices: Notice[]
  payments: Payment[]
  tickets: Ticket[]
  suggestions: AiSuggestion[]
  activity: { date: string; text: string }[]
  /** tiene una suscripción cobrada por Stripe */
  billing?: boolean
  cancels?: boolean
  stages?: GoalStage[]
  events?: CalendarEvent[]
  reports?: MonthlyReport[]
  swaps?: Swap[]
}

export interface GoalStage { id: string; mainGoal: string; stageGoal: string; startsOn: string; nextReview?: string; endedOn?: string }
export interface CalendarEvent { id: string; activity: string; startsAt: string; durationMin?: number; priority: 'recreativa' | 'importante' | 'alta'; weekly: boolean }
export interface ReportData { sessions: number; planned: number; compliance: number; sets: number; volumeKg: number; improved: string[] }
export interface MonthlyReport { id: string; month: string; data: ReportData; comment: string; published: boolean }
export interface Swap { id: string; from: string; to: string; comment: string; status: 'pending' | 'approved' | 'rejected'; date: string }

export type Session = { role: 'cliente'; clientId: string } | { role: 'admin' } | null

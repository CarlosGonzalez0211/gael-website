import type { Localized } from '../../i18n/LanguageContext'

export type MethodStep = {
  /** Mono step number, "01" to "04". */
  number: string
  title: string
  /** Duration chip, e.g. "Semana 1". */
  duration: string
  body: string
  /** Exactly three "what you get" items. */
  gets: [string, string, string]
}

export type MethodContent = {
  eyebrow: string
  titleLead: string
  titleAccent: string
  lede: string
  /** Label above each step's list of deliverables. */
  getsLabel: string
  /** Accessible label for the step progress indicator. */
  progressLabel: string
  /** Small cue shown at the start of the pinned sequence. */
  scrollHint: string
  steps: [MethodStep, MethodStep, MethodStep, MethodStep]
  closing: string
  cta: string
  explore: string
  /** Note under the steps: cadence depends on the plan (Plans is the source of truth). */
  cadenceNote: string
}

export const methodContent: Localized<MethodContent> = {
  es: {
    eyebrow: 'Método',
    titleLead: 'De tu cuenta al resultado,',
    titleAccent: 'paso a paso.',
    lede: 'Un proceso claro, con puntos de revisión medibles. Siempre sabes qué sigue, qué se mide y por qué se ajusta tu plan.',
    getsLabel: 'Lo que recibes',
    progressLabel: 'Avance por pasos del método',
    scrollHint: 'Sigue bajando',
    steps: [
      {
        number: '01',
        title: 'Crea tu cuenta',
        duration: 'Semana 1',
        body: 'Abres tu cuenta y llenas tu información: tu historial de salud, tus lesiones previas, tu rutina diaria y lo que quieres lograr. Tu plan se construye sobre ese punto de partida.',
        gets: [
          'Historial de salud y de lesiones',
          'Tu propia cuenta',
          'Metas claras y medibles',
        ],
      },
      {
        number: '02',
        title: 'Plan a medida',
        duration: 'Semana 1–2',
        body: 'Con tu información preparo tu rutina y tu plan: periodización del entrenamiento, guía nutricional y trabajo de prevención de lesiones, todo adaptado a tus horarios y a tu vida real.',
        gets: [
          'Programa de entrenamiento periodizado',
          'Guía nutricional con objetivos de macros',
          'Rutina de prevención y movilidad',
        ],
      },
      {
        number: '03',
        title: 'Entrenamiento y seguimiento',
        duration: 'Continuo',
        body: 'Entrenamos en persona o en línea, según tu plan. Reviso cómo vas y corrijo tu técnica para que cada repetición cuente y se sienta segura.',
        gets: [
          'Sesiones presenciales o en línea',
          'Revisiones de avance',
          'Revisión de técnica con retroalimentación',
        ],
      },
      {
        number: '04',
        title: 'Progreso y ajustes',
        duration: 'Periódica',
        body: 'Revisamos de forma periódica qué cambió de verdad. Con esos datos ajusto tu plan y seguimos avanzando con criterio, no a ojo.',
        gets: [
          'Revisiones de progreso',
          'Comparación con tu punto de partida',
          'Ajustes al plan según tus resultados',
        ],
      },
    ],
    closing: 'Todo empieza con tu cuenta y tu información. Así sabemos desde dónde arrancar y a dónde quieres llegar.',
    cta: 'Crea tu cuenta',
    explore: 'o conoce la ciencia detrás del método',
    cadenceNote: 'La frecuencia de las revisiones depende de tu plan.',
  },
  en: {
    eyebrow: 'Method',
    titleLead: 'From sign-up to results,',
    titleAccent: 'step by step.',
    lede: 'A clear process with measurable checkpoints. You always know what comes next, what gets measured and why your plan changes.',
    getsLabel: 'What you get',
    progressLabel: 'Method progress by step',
    scrollHint: 'Keep scrolling',
    steps: [
      {
        number: '01',
        title: 'Create your account',
        duration: 'Week 1',
        body: 'You open your account and fill in your information: health history, past injuries, daily routine and what you want to achieve. Your plan is built on that starting point.',
        gets: [
          'Health and injury history',
          'Your own account',
          'Clear, measurable goals',
        ],
      },
      {
        number: '02',
        title: 'Custom plan',
        duration: 'Week 1–2',
        body: 'With your information, I build your routine and plan: periodized training, nutrition guidance and injury-prevention work, all fitted around your schedule and your real life.',
        gets: [
          'Periodized training program',
          'Nutrition guide with macro targets',
          'Prevention and mobility routine',
        ],
      },
      {
        number: '03',
        title: 'Training and follow-up',
        duration: 'Ongoing',
        body: "We train in person or online, depending on your plan. I check how you're doing and refine your technique so every rep counts and feels safe.",
        gets: [
          'In-person or online sessions',
          'Progress check-ins',
          'Technique review with feedback',
        ],
      },
      {
        number: '04',
        title: 'Progress and adjustments',
        duration: 'Periodic',
        body: 'We regularly review what has actually changed. I use those numbers to adjust your plan, so progress is guided by data, not guesswork.',
        gets: [
          'Re-testing',
          'Comparison with your starting point',
          'Plan adjustments based on your results',
        ],
      },
    ],
    closing: 'It all starts with your account and your information, so we know where you are beginning and where you want to go.',
    cta: 'Create your account',
    explore: 'or explore the science behind the method',
    cadenceNote: 'How often we check in and re-test depends on your plan.',
  },
}

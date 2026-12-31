import type { Localized } from '../../i18n/LanguageContext'

export type TierId = 'base' | 'online' | 'integral' | 'elite'
export type ModalityKind = 'digital' | 'online' | 'hybrid' | 'inperson'

/** Language-independent plan data. Prices are PLACEHOLDER proposals (MXN / month), see BUILD_BRIEF §9. */
export const tierMeta: Record<TierId, { price: number; level: 1 | 2 | 3 | 4; modality: ModalityKind }> = {
  base: { price: 690, level: 1, modality: 'digital' },
  online: { price: 1490, level: 2, modality: 'online' },
  integral: { price: 2990, level: 3, modality: 'hybrid' },
  elite: { price: 5490, level: 4, modality: 'inperson' },
}

export const tierOrder: readonly TierId[] = ['base', 'online', 'integral', 'elite']

/** Days of notice to cancel or switch plans. PLACEHOLDER policy, editable. */
export const noticeDays = 7

type Tier = {
  id: TierId
  name: string
  bestFor: string
  modality: string
  /** Lead-in line above the feature list ("Everything in X, plus:"). */
  lead: string
  features: readonly string[]
  cta: string
  /** Prefilled WhatsApp message naming the plan. */
  waMessage: string
}

/** true = included, false = not included, string = short text value. One entry per tier, in `tierOrder`. */
type Cell = boolean | string
type CompareRow = { label: string; cells: readonly [Cell, Cell, Cell, Cell] }

type PlansContent = {
  eyebrow: string
  title: string
  lede: string
  /** Locale used by Intl.NumberFormat for prices. */
  locale: string
  currencySuffix: string
  levelLabel: string
  levelAria: string // "{n}" / "{max}" placeholders
  recommended: string
  tiers: readonly Tier[]
  compare: {
    open: string
    close: string
    caption: string
    featureHeader: string
    included: string
    notIncluded: string
    rows: readonly CompareRow[]
  }
  footnote: {
    taxNote: string
    policy: string
  }
  /** Handoff link to the FAQ (R-11). */
  next: string
}

export const plansContent: Localized<PlansContent> = {
  es: {
    eyebrow: 'Planes',
    title: 'Elige cuánto acompañamiento necesitas.',
    lede: 'Todos los planes empiezan creando tu cuenta y llenando tu información, y puedes subir o bajar de nivel cuando lo necesites.',
    locale: 'es-MX',
    currencySuffix: 'MXN / mes',
    levelLabel: 'Nivel de acompañamiento',
    levelAria: 'Nivel de acompañamiento: {n} de {max}',
    recommended: 'Recomendado',
    tiers: [
      {
        id: 'base',
        name: 'Base',
        bestFor: 'Ideal para quien ya tiene hábito y solo necesita una guía clara.',
        modality: 'Digital',
        lead: 'Incluye:',
        features: [
          'Plan de entrenamiento personalizado, entregado cada mes',
          'Videoteca de ejercicios con indicaciones de técnica',
          'Ajuste mensual de tu plan',
          'Atención por correo', // PLACEHOLDER: confirm channels and hours
        ],
        cta: 'Elegir este plan',
        waMessage: 'Hola Gael, me interesa el plan Base. ¿Cómo empiezo?',
      },
      {
        id: 'online',
        name: 'Online Coaching',
        bestFor: 'Ideal si quieres seguimiento cercano, entrenes donde entrenes.',
        modality: 'En línea',
        lead: 'Todo lo de Base, más:',
        features: [
          'Guía nutricional con objetivos de macros',
          'Revisiones semanales',
          'Revisión de técnica por video',
          'Atención por WhatsApp en horario laboral', // PLACEHOLDER: confirm hours
        ],
        cta: 'Elegir este plan',
        waMessage: 'Hola Gael, me interesa el plan Online Coaching. ¿Cómo empiezo?',
      },
      {
        id: 'integral',
        name: 'Integral',
        bestFor: 'Ideal si quieres entrenar conmigo en persona, con un enfoque completo.',
        modality: 'Presencial + en línea',
        lead: 'Todo lo de Online Coaching, más:',
        features: [
          '8 sesiones presenciales 1:1 al mes (2 por semana)',
          'Guía nutricional personalizada y seguimiento mensual de composición corporal',
          'Protocolo de prevención de lesiones y movilidad',
          'WhatsApp prioritario',
        ],
        cta: 'Elegir este plan',
        waMessage: 'Hola Gael, me interesa el plan Integral. ¿Cómo empiezo?',
      },
      {
        id: 'elite',
        name: 'Élite Clínico',
        bestFor: 'Ideal si regresas tras una lesión o buscas el máximo nivel de atención.',
        modality: 'Presencial 1:1',
        lead: 'Todo lo de Integral, más:',
        features: [
          '12 a 16 sesiones presenciales 1:1 al mes (3 a 4 por semana)',
          'Protocolo de regreso al entrenamiento, coordinado con tu médico o fisioterapeuta',
          'Revisión de progreso cada 4 semanas con reporte de progreso',
          'Guía nutricional con ajustes quincenales',
          'WhatsApp directo en horario extendido y agenda flexible',
        ],
        cta: 'Elegir este plan',
        waMessage: 'Hola Gael, me interesa el plan Élite Clínico. ¿Cómo empiezo?',
      },
    ],
    compare: {
      open: 'Comparar planes a detalle',
      close: 'Ocultar comparación',
      caption: 'Comparación detallada de los cuatro planes',
      featureHeader: 'Qué incluye',
      included: 'Incluido',
      notIncluded: 'No incluido',
      rows: [
        { label: 'Plan de entrenamiento personalizado', cells: [true, true, true, true] },
        { label: 'Videoteca de técnica', cells: [true, true, true, true] },
        { label: 'Guía nutricional y macros', cells: [false, true, 'Personalizada', 'Ajuste quincenal'] },
        { label: 'Revisiones semanales', cells: [false, true, true, true] },
        { label: 'Revisión de técnica por video', cells: [false, true, true, true] },
        { label: 'Sesiones presenciales al mes', cells: [false, false, '8', '12–16'] },
        { label: 'Seguimiento de composición corporal', cells: [false, false, 'Mensual', 'Mensual'] },
        { label: 'Protocolo de prevención y movilidad', cells: [false, false, true, true] },
        { label: 'Readaptación tras una lesión (con tu médico o fisio)', cells: [false, false, false, true] },
        { label: 'Revisión de progreso cada 4 semanas', cells: [false, false, false, true] },
        { label: 'Atención', cells: ['Correo', 'Horario laboral', 'Prioritario', 'Extendido'] },
      ],
    },
    footnote: {
      taxNote: 'Precios en pesos mexicanos (MXN), IVA incluido.', // PLACEHOLDER: confirm whether prices include IVA
      policy: `Sin plazos forzosos: cancela o cambia de plan con ${noticeDays} días de aviso.`, // PLACEHOLDER policy: confirm
    },
    next: '¿Dudas? Revisa las preguntas frecuentes',
  },
  en: {
    eyebrow: 'Plans',
    title: 'Choose how much guidance you need.',
    lede: 'Every plan starts with creating your account and filling in your information, and you can move up or down a tier whenever you need to.',
    locale: 'en-US',
    currencySuffix: 'MXN / month',
    levelLabel: 'Guidance level',
    levelAria: 'Guidance level: {n} of {max}',
    recommended: 'Recommended',
    tiers: [
      {
        id: 'base',
        name: 'Base',
        bestFor: 'Best for people who already train and just need a clear plan.',
        modality: 'Digital',
        lead: 'Includes:',
        features: [
          'Personalized training plan, delivered monthly',
          'Exercise video library with technique cues',
          'Monthly plan adjustment',
          'Email support', // PLACEHOLDER: confirm channels and hours
        ],
        cta: 'Choose this plan',
        waMessage: "Hi Gael, I'm interested in the Base plan. How do I get started?",
      },
      {
        id: 'online',
        name: 'Online Coaching',
        bestFor: 'Best if you want close follow-up, wherever you train.',
        modality: 'Online',
        lead: 'Everything in Base, plus:',
        features: [
          'Nutrition guide with macro targets',
          'Weekly check-ins',
          'Video technique review',
          'WhatsApp support during business hours', // PLACEHOLDER: confirm hours
        ],
        cta: 'Choose this plan',
        waMessage: "Hi Gael, I'm interested in the Online Coaching plan. How do I start?",
      },
      {
        id: 'integral',
        name: 'Integral',
        bestFor: 'Best if you want to train with me in person, with a complete approach.',
        modality: 'In person + online',
        lead: 'Everything in Online Coaching, plus:',
        features: [
          '8 in-person 1:1 sessions a month (twice a week)',
          'Personalized nutrition guide and monthly body-composition tracking',
          'Injury-prevention and mobility protocol',
          'Priority WhatsApp',
        ],
        cta: 'Choose this plan',
        waMessage: "Hi Gael, I'm interested in the Integral plan. How do I start?",
      },
      {
        id: 'elite',
        name: 'Élite Clínico',
        bestFor: "Best if you're returning from an injury or want the highest level of attention.",
        modality: 'In person 1:1',
        lead: 'Everything in Integral, plus:',
        features: [
          '12 to 16 in-person 1:1 sessions a month (3 to 4 a week)',
          'Return-to-training protocol, coordinated with your physician or physiotherapist',
          'Progress review every 4 weeks with a progress report',
          'Nutrition guide adjusted every two weeks',
          'Direct WhatsApp in extended hours and flexible scheduling',
        ],
        cta: 'Choose this plan',
        waMessage: "Hi Gael, I'm interested in the Élite Clínico plan. How do I start?",
      },
    ],
    compare: {
      open: 'Compare plans in detail',
      close: 'Hide comparison',
      caption: 'Detailed comparison of the four plans',
      featureHeader: "What's included",
      included: 'Included',
      notIncluded: 'Not included',
      rows: [
        { label: 'Personalized training plan', cells: [true, true, true, true] },
        { label: 'Technique video library', cells: [true, true, true, true] },
        { label: 'Nutrition guide and macros', cells: [false, true, 'Personalized', 'Every 2 weeks'] },
        { label: 'Weekly check-ins', cells: [false, true, true, true] },
        { label: 'Video technique review', cells: [false, true, true, true] },
        { label: 'In-person sessions per month', cells: [false, false, '8', '12–16'] },
        { label: 'Body-composition tracking', cells: [false, false, 'Monthly', 'Monthly'] },
        { label: 'Prevention and mobility protocol', cells: [false, false, true, true] },
        { label: 'Return to training after injury (with your physician or physio)', cells: [false, false, false, true] },
        { label: 'Progress review every 4 weeks', cells: [false, false, false, true] },
        { label: 'Support', cells: ['Email', 'Business hours', 'Priority', 'Extended'] },
      ],
    },
    footnote: {
      taxNote: 'Prices in Mexican pesos (MXN), VAT included.', // PLACEHOLDER: confirm whether prices include VAT
      policy: `No lock-in contracts: cancel or switch plans with ${noticeDays} days' notice.`, // PLACEHOLDER policy: confirm
    },
    next: 'Questions? Read the FAQ',
  },
}

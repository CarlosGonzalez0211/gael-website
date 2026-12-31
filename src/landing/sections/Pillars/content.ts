import type { Localized } from '../../i18n/LanguageContext'

export type PillarCopy = {
  /** Mono index, e.g. "A". */
  index: string
  /** Small mono descriptor shown next to the index. */
  kicker: string
  title: string
  /** Two sentences. */
  description: string
  includesLabel: string
  includes: string[]
}

export type PillarsContent = {
  eyebrow: string
  titleLead: string
  titleAccent: string
  lede: string
  training: PillarCopy
  nutrition: PillarCopy
  injuries: PillarCopy
  visuals: {
    /** Shown on every micro-visual so nobody reads the numbers as real data. */
    illustrative: string
    training: {
      caption: string
      yLabel: string
      /** Labels under the x axis, at weeks 1, 4, 8 and 12. */
      weeks: [string, string, string, string]
      aria: string
    }
    nutrition: {
      caption: string
      protein: string
      carbs: string
      fats: string
      aria: string
    }
    injuries: {
      caption: string
      measure: string
      aria: string
    }
  }
  disclaimer: string
  /** Handoff link to the Method section. */
  next: string
}

export const pillarsContent: Localized<PillarsContent> = {
  es: {
    eyebrow: 'Enfoque',
    titleLead: 'Tres disciplinas,',
    titleAccent: 'un solo plan.',
    lede: 'Entrenamiento, nutrición y prevención de lesiones no se trabajan por separado: se ajustan entre sí. Por eso los integro en tu plan desde el primer día, en lugar de venderlos como servicios sueltos.',
    training: {
      index: 'A',
      kicker: 'Fuerza y acondicionamiento',
      title: 'Entrenamiento',
      description:
        'Programas de fuerza y acondicionamiento pensados para tu nivel, tu tiempo y tu objetivo. Cada bloque tiene una lógica: la carga sube de forma gradual y el descanso está planeado, no improvisado.',
      includesLabel: 'Incluye',
      includes: [
        'Fuerza e hipertrofia',
        'Acondicionamiento cardiovascular',
        'Movilidad y control motor',
        'Periodización por bloques',
        'Técnica y progresión de ejercicios',
      ],
    },
    nutrition: {
      index: 'B',
      kicker: 'Guía y hábitos',
      title: 'Nutrición',
      description:
        'Una guía práctica para comer mejor sin dietas extremas: objetivos claros y hábitos que sí puedes sostener. No sustituye a un nutriólogo cuando tu caso lo requiere.',
      includesLabel: 'Incluye',
      includes: [
        'Cálculo de requerimientos y macros',
        'Hábitos y adherencia',
        'Hidratación',
        'Suplementación basada en evidencia',
      ],
    },
    injuries: {
      index: 'C',
      kicker: 'Prevención y readaptación',
      title: 'Lesiones',
      description:
        'Trabajo de prevención y regreso progresivo al entrenamiento, siempre en coordinación con tu médico o fisioterapeuta. Es acompañamiento, no diagnóstico ni atención médica.',
      includesLabel: 'Incluye',
      includes: [
        'Prevención en rodilla, hombro y espalda baja',
        'Readaptación progresiva al entrenamiento',
        'Regreso seguro al entrenamiento',
      ],
    },
    visuals: {
      illustrative: 'Ejemplo ilustrativo',
      training: {
        caption: 'Sobrecarga progresiva',
        yLabel: 'Carga',
        weeks: ['Sem 1', 'Sem 4', 'Sem 8', 'Sem 12'],
        aria: 'Gráfica ilustrativa de sobrecarga progresiva: la carga de entrenamiento sube en escalones a lo largo de 12 semanas.',
      },
      nutrition: {
        caption: 'Distribución de macros',
        protein: 'Proteína',
        carbs: 'Carbohidratos',
        fats: 'Grasas',
        aria: 'Gráfica de anillo ilustrativa con un reparto de ejemplo: 30 % proteína, 45 % carbohidratos y 25 % grasas.',
      },
      injuries: {
        caption: 'Rango de movimiento',
        measure: 'Flexión de rodilla',
        aria: 'Medidor ilustrativo de rango de movimiento, de 0 a 140 grados, con la aguja en 112 grados.',
      },
    },
    disclaimer:
      'Soy entrenador físico certificado: la guía nutricional no sustituye a un nutriólogo, y el trabajo con lesiones lo hago en coordinación con tu médico o fisioterapeuta.',
    next: 'Así trabajamos, paso a paso',
  },
  en: {
    eyebrow: 'Approach',
    titleLead: 'Three disciplines,',
    titleAccent: 'one plan.',
    lede: "Training, nutrition and injury prevention aren't separate tracks: each one shapes the others. That's why I build them into your plan from day one instead of selling them as stand-alone services.",
    training: {
      index: 'A',
      kicker: 'Strength and conditioning',
      title: 'Training',
      description:
        'Strength and conditioning programs built around your level, your schedule and your goal. Every block has a logic: load rises gradually and recovery is planned, not improvised.',
      includesLabel: 'Includes',
      includes: [
        'Strength and hypertrophy',
        'Cardiovascular conditioning',
        'Mobility and motor control',
        'Block periodization',
        'Exercise technique and progression',
      ],
    },
    nutrition: {
      index: 'B',
      kicker: 'Guidance and habits',
      title: 'Nutrition',
      description:
        "Practical guidance for eating better without extreme diets: clear targets and habits you can actually keep. It doesn't replace a registered dietitian when your case calls for one.",
      includesLabel: 'Includes',
      includes: [
        'Energy needs and macro targets',
        'Habits and adherence',
        'Hydration',
        'Evidence-based supplementation',
      ],
    },
    injuries: {
      index: 'C',
      kicker: 'Prevention and return to training',
      title: 'Injuries',
      description:
        "Prevention work and a gradual return to training, always coordinated with your physician or physiotherapist. It's support, not diagnosis or medical care.",
      includesLabel: 'Includes',
      includes: [
        'Knee, shoulder and low-back prevention',
        'Gradual return to training',
        'A safe return to training',
      ],
    },
    visuals: {
      illustrative: 'Illustrative example',
      training: {
        caption: 'Progressive overload',
        yLabel: 'Load',
        weeks: ['Wk 1', 'Wk 4', 'Wk 8', 'Wk 12'],
        aria: 'Illustrative progressive overload chart: training load rises in steps over 12 weeks.',
      },
      nutrition: {
        caption: 'Macro split',
        protein: 'Protein',
        carbs: 'Carbs',
        fats: 'Fats',
        aria: 'Illustrative donut chart with a sample split: 30% protein, 45% carbohydrates and 25% fats.',
      },
      injuries: {
        caption: 'Range of motion',
        measure: 'Knee flexion',
        aria: 'Illustrative range-of-motion gauge from 0 to 140 degrees, with the needle at 112 degrees.',
      },
    },
    disclaimer:
      "I'm a certified personal trainer: nutrition guidance doesn't replace a registered dietitian, and I do injury work in coordination with your physician or physiotherapist.",
    next: 'How we work, step by step',
  },
}

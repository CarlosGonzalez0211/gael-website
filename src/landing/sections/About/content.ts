import type { Localized } from '../../i18n/LanguageContext'

type Four<T> = [T, T, T, T]
type Three<T> = [T, T, T]

export type AboutContent = {
  eyebrow: string
  title: string
  paragraphs: Three<string>
  portraitAlt: string
  details: Three<{ label: string; value: string }>
  principlesLabel: string
  principles: Four<{ title: string; text: string }>
  stats: Three<{ prefix: string; value: number; unit: string; label: string }>
  link: string
}

export const aboutContent: Localized<AboutContent> = {
  es: {
    eyebrow: 'Sobre mí',
    title: 'Tu cuerpo no es una plantilla. Tu plan tampoco.',
    paragraphs: [
      'Soy Gael, entrenador físico certificado en Ciudad Juárez. Acompaño a adultos que quieren moverse mejor y sentirse fuertes: desde quien entrena por primera vez hasta quien vuelve al gimnasio después de una lesión.',
      'Combino entrenamiento, guía nutricional y prevención de lesiones porque en tu cuerpo todo está conectado. La fuerza que ganas depende de cómo comes, cómo descansas y cómo se mueven tus articulaciones. Cuando hay una lesión de por medio, trabajo en coordinación con tu médico o fisioterapeuta, nunca en su lugar.',
      'Mi filosofía es sencilla: primero te conozco, después programo. Aumento la carga de forma gradual, cuido la técnica y prefiero la constancia a la intensidad. No te prometo resultados de la noche a la mañana; te propongo un plan claro, que puedas sostener y entender.',
    ],
    portraitAlt: 'Gael Barraza, entrenador físico certificado',
    details: [
      { label: 'Ubicación', value: 'Ciudad Juárez' },
      { label: 'Modalidad', value: 'Presencial y en línea' },
      // PLACEHOLDER: confirm Gael coaches in English.
      { label: 'Idiomas', value: 'Español / English' },
    ],
    principlesLabel: 'Principios',
    principles: [
      {
        title: 'Conocerte antes de programar',
        text: 'Movilidad, postura, historial y objetivos: nadie debería entrenar con un plan que no se hizo para su cuerpo.',
      },
      {
        title: 'Progresión medible',
        text: 'Registramos cargas, repeticiones y sensaciones para ajustar el plan con datos, no con corazonadas.',
      },
      {
        title: 'Técnica antes que carga',
        text: 'Moverte bien hoy es lo que te permite entrenar fuerte durante años.',
      },
      {
        title: 'Educación: entender el porqué',
        text: 'Te explico cada ejercicio y cada ajuste para que ganes criterio y autonomía.',
      },
    ],
    stats: [
      // PLACEHOLDER: replace with Gael's real years of experience.
      { prefix: '+', value: 6, unit: 'años', label: 'de experiencia' },
      // PLACEHOLDER: replace with the real number of people he has trained.
      { prefix: '+', value: 150, unit: 'personas', label: 'acompañadas' },
      { prefix: '', value: 3, unit: 'disciplinas', label: 'entrenamiento, nutrición y prevención' },
    ],
    link: 'Conoce mi enfoque',
  },
  en: {
    eyebrow: 'About me',
    title: "Your body isn't a template. Neither is your plan.",
    paragraphs: [
      "I'm Gael, a certified personal trainer based in Ciudad Juárez. I work with adults who want to move better and feel strong, from people training for the first time to those returning to the gym after an injury.",
      "I combine training, nutrition guidance and injury prevention because your body doesn't work in silos. The strength you build depends on how you eat, how you rest and how well your joints move. When an injury is involved, I work alongside your physician or physiotherapist, never in place of them.",
      "My philosophy is simple: get to know you first, then program. I raise the load gradually, protect technique and favor consistency over intensity. I won't promise overnight results. I'll give you a clear plan you can sustain and understand.",
    ],
    portraitAlt: 'Gael Barraza, certified personal trainer',
    details: [
      { label: 'Location', value: 'Ciudad Juárez' },
      { label: 'Format', value: 'In person and online' },
      // PLACEHOLDER: confirm Gael coaches in English.
      { label: 'Languages', value: 'Español / English' },
    ],
    principlesLabel: 'Principles',
    principles: [
      {
        title: 'Know you before programming',
        text: "Mobility, posture, history and goals: nobody should train with a plan that wasn't built for their body.",
      },
      {
        title: 'Measurable progression',
        text: 'We log loads, reps and how you feel, so the plan is adjusted with data rather than hunches.',
      },
      {
        title: 'Technique before load',
        text: 'Moving well today is what lets you train hard for years.',
      },
      {
        title: 'Education: knowing the why',
        text: 'I explain every exercise and every adjustment so you build judgment and independence.',
      },
    ],
    stats: [
      // PLACEHOLDER: replace with Gael's real years of experience.
      { prefix: '+', value: 6, unit: 'years', label: 'of experience' },
      // PLACEHOLDER: replace with the real number of people he has trained.
      { prefix: '+', value: 150, unit: 'people', label: 'coached' },
      { prefix: '', value: 3, unit: 'disciplines', label: 'training, nutrition and prevention' },
    ],
    link: 'See my approach',
  },
}

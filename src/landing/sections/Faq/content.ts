import type { Localized } from '../../i18n/LanguageContext'
// Prices and policies live in Plans (single source of truth, R-5): import, never retype.
import { noticeDays } from '../Plans/content'

type FaqContent = {
  eyebrow: string
  title: string
  lede: string
  cta: string
  ctaMessage: string
  items: readonly { id: string; q: string; a: readonly string[] }[]
  /** Handoff link to Contact (R-11). */
  next: string
}

export const faqContent: Localized<FaqContent> = {
  es: {
    eyebrow: 'Preguntas',
    title: 'Preguntas frecuentes',
    lede: 'Lo que suelen preguntarme antes de empezar. Si tu duda no está aquí, escríbeme y la resolvemos.',
    cta: 'Pregúntame por WhatsApp',
    ctaMessage: 'Hola Gael, tengo una duda antes de empezar a entrenar contigo.',
    items: [
      {
        id: 'experiencia',
        q: '¿Necesito experiencia previa?',
        a: [
          'No. El plan se construye desde donde estás hoy. Si nunca has entrenado, empezamos con técnica y movimientos básicos; si ya tienes experiencia, tu información sirve para ajustar volumen e intensidad a tu nivel real.',
        ],
      },
      {
        id: 'empezar',
        q: '¿Cómo empiezo?',
        a: [
          'Creas tu cuenta y llenas tu información: tu objetivo, tu experiencia entrenando, tus lesiones previas y tu rutina diaria.',
          'Con eso preparo tu rutina y todo lo que incluye tu plan.',
        ],
      },
      {
        id: 'lesion',
        q: '¿Puedo entrenar contigo si tengo una lesión?',
        a: [
          'Sí, siempre que tu médico o fisioterapeuta te dé el visto bueno para hacer ejercicio. Yo no diagnostico ni trato lesiones: trabajo con las indicaciones de tu profesional de la salud y adapto los ejercicios, las cargas y la progresión a lo que te permiten.',
          'Si tienes dolor sin diagnóstico, lo primero es que te revisen. Con el plan Élite Clínico coordino el regreso al entrenamiento directamente con tu médico o fisio.',
        ],
      },
      {
        id: 'alimentacion',
        q: '¿Incluyes guía nutricional?',
        a: [
          'Te doy una guía nutricional: hábitos, cálculo de macros según tu objetivo y ejemplos de cómo repartirlos en el día. No es una dieta clínica ni un menú cerrado, y no sustituye a un nutriólogo. Está incluida desde el plan Online Coaching.',
          'Si tienes una condición médica (diabetes, enfermedad renal, trastornos de la conducta alimentaria, embarazo, entre otras), te recomiendo trabajar con un nutriólogo y coordino con él o ella.',
        ],
      },
      {
        id: 'presencial',
        q: '¿Dónde son las sesiones presenciales?',
        // PLACEHOLDER: confirm zones, gyms and whether home / park sessions are offered.
        a: [
          'En Ciudad Juárez: en un gimnasio, en tu casa o en un parque, según el plan y lo que mejor funcione para ti. Las zonas y los espacios disponibles los confirmamos cuando armemos tu plan.',
        ],
      },
      {
        id: 'online',
        q: '¿Cómo funciona el coaching en línea?',
        // PLACEHOLDER: confirm WhatsApp hours (keep in sync with Plans).
        a: [
          'Creas tu cuenta y llenas tu información. Después recibes tu plan con videos de cada ejercicio, entrenas por tu cuenta donde prefieras y me mandas un reporte semanal de cómo vas. Revisamos tu avance, ajustamos cargas y, si me mandas videos de tus series, te doy correcciones de técnica.',
          'Resuelvo tus dudas por WhatsApp en horario laboral.',
        ],
      },
      {
        id: 'resultados',
        q: '¿En cuánto tiempo veré resultados?',
        a: [
          'Depende de tu punto de partida, tu constancia, tu descanso y tu alimentación. Como referencia, entre 4 y 8 semanas suelen notarse cambios en fuerza, energía y hábitos; los cambios en composición corporal tardan más.',
          'No prometo resultados específicos ni plazos. Lo que sí hago es medir tu avance con regularidad para que tomes decisiones con datos, no con suposiciones.',
        ],
      },
      {
        id: 'cambios',
        q: '¿Puedo cambiar de plan o cancelar?',
        // PLACEHOLDER policy: confirm notice period and billing cutoff (keep in sync with Plans).
        a: [
          `Sí. No hay plazos forzosos: puedes subir o bajar de plan, o cancelar, con ${noticeDays} días de aviso antes de tu siguiente cobro mensual.`,
        ],
      },
      {
        id: 'pagos',
        q: '¿Qué formas de pago aceptas?',
        // PLACEHOLDER: confirm accepted payment methods.
        a: ['Transferencia bancaria, tarjeta y efectivo. El cobro es mensual y los datos de pago te los comparto por WhatsApp al confirmar tu plan.'],
      },
    ],
    next: '¿Listo? Crea tu cuenta',
  },
  en: {
    eyebrow: 'FAQ',
    title: 'Frequently asked questions',
    lede: "What people usually ask before they start. If yours isn't here, message me and we'll sort it out.",
    cta: 'Ask me on WhatsApp',
    ctaMessage: 'Hi Gael, I have a question before I start training with you.',
    items: [
      {
        id: 'experiencia',
        q: 'Do I need previous experience?',
        a: [
          "No. The plan is built from where you are today. If you've never trained, we start with technique and basic movements; if you have experience, your information helps set volume and intensity to your real level.",
        ],
      },
      {
        id: 'empezar',
        q: 'How do I start?',
        a: [
          'You create your account and fill in your information: your goal, training experience, past injuries and daily routine.',
          'With that, I put together your routine and everything your plan includes.',
        ],
      },
      {
        id: 'lesion',
        q: 'Can I train with you if I have an injury?',
        a: [
          'Yes, as long as your physician or physiotherapist clears you to exercise. I don’t diagnose or treat injuries: I work from your healthcare professional’s guidance and adapt exercises, loads and progression to what they allow.',
          'If you have pain without a diagnosis, the first step is to get it checked. With the Élite Clínico plan I coordinate your return to training directly with your physician or physio.',
        ],
      },
      {
        id: 'alimentacion',
        q: 'Do you include nutrition guidance?',
        a: [
          "I give you a nutrition guide: habits, macro targets based on your goal and examples of how to spread them through the day. It's not a clinical diet or a fixed menu, and it doesn't replace a registered dietitian. It's included in Online Coaching and above.",
          "If you have a medical condition (diabetes, kidney disease, an eating disorder or pregnancy, among others), I recommend working with a registered dietitian and I'll coordinate with them.",
        ],
      },
      {
        id: 'presencial',
        q: 'Where do the in-person sessions take place?',
        // PLACEHOLDER: confirm zones, gyms and whether home / park sessions are offered.
        a: [
          'In Ciudad Juárez: at a gym, at your home or in a park, depending on the plan and what works best for you. We confirm the areas and available spaces when we put your plan together.',
        ],
      },
      {
        id: 'online',
        q: 'How does online coaching work?',
        // PLACEHOLDER: confirm WhatsApp hours (keep in sync with Plans).
        a: [
          "You create your account and fill in your information. Then you get your plan with a video for every exercise, train wherever you prefer and send me a weekly report on how it's going. We review your progress, adjust loads and, if you send videos of your sets, I give you technique corrections.",
          'I answer your questions on WhatsApp during business hours.',
        ],
      },
      {
        id: 'resultados',
        q: 'How soon will I see results?',
        a: [
          'It depends on your starting point, consistency, sleep and nutrition. As a rough guide, changes in strength, energy and habits are usually noticeable within 4 to 8 weeks; body-composition changes take longer.',
          "I don't promise specific results or timelines. What I do is track your progress regularly so decisions are based on data, not guesses.",
        ],
      },
      {
        id: 'cambios',
        q: 'Can I switch plans or cancel?',
        // PLACEHOLDER policy: confirm notice period and billing cutoff (keep in sync with Plans).
        a: [
          `Yes. There are no lock-in contracts: you can move up or down a plan, or cancel, with ${noticeDays} days' notice before your next monthly charge.`,
        ],
      },
      {
        id: 'pagos',
        q: 'What payment methods do you accept?',
        // PLACEHOLDER: confirm accepted payment methods.
        a: ['Bank transfer, card and cash. Billing is monthly, and I share the payment details on WhatsApp when you confirm your plan.'],
      },
    ],
    next: 'Ready? Create your account',
  },
}

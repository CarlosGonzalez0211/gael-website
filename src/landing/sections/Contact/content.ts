import type { Localized } from '../../i18n/LanguageContext'

type Option = { value: string; label: string }

type ContactContent = {
  eyebrow: string
  titleLead: string
  titleEmph: string
  lede: string
  channels: {
    heading: string
    whatsapp: { label: string; value: string; message: string }
    email: { label: string }
    instagram: { label: string }
    openAria: string
  }
  location: { label: string; value: string }
  hours: { label: string; value: string }
  form: {
    heading: string
    intro: string
    name: { label: string; placeholder: string; error: string }
    goal: { label: string; placeholder: string; error: string; options: readonly Option[] }
    injury: { label: string; options: readonly Option[] }
    modality: { label: string; options: readonly Option[] }
    plan: { label: string; placeholder: string; options: readonly Option[]; unknown: Option }
    message: { label: string; optional: string; placeholder: string }
    required: string
    submit: string
    note: string
  }
  /** Builds the structured WhatsApp message from the form answers. */
  compose: {
    greeting: (name: string) => string
    goal: string
    injury: string
    modality: string
    plan: string
    message: string
    closing: string
  }
}

export const contactContent: Localized<ContactContent> = {
  es: {
    eyebrow: 'Contacto',
    titleLead: '¿Tienes dudas?',
    titleEmph: 'Escríbeme.',
    lede: 'Para empezar solo crea tu cuenta. Si antes quieres preguntar algo, escríbeme.',
    channels: {
      heading: 'Escríbeme directo',
      whatsapp: {
        label: 'WhatsApp',
        value: 'La forma más rápida de llegar a mí',
        message: 'Hola Gael, tengo una pregunta sobre tus planes.',
      },
      email: { label: 'Correo' },
      instagram: { label: 'Instagram' },
      openAria: 'Se abre en una pestaña nueva',
    },
    location: { label: 'Ubicación', value: 'Ciudad Juárez · Presencial y en línea' },
    // PLACEHOLDER: confirm real availability.
    hours: { label: 'Horario', value: 'Lun–Sáb · 6:00–21:00' },
    form: {
      heading: 'Cuéntame un poco de ti',
      intro: 'Con estos datos preparo mejor la primera conversación.',
      name: { label: 'Nombre', placeholder: 'Tu nombre', error: 'Escribe tu nombre para continuar.' },
      goal: {
        label: 'Objetivo principal',
        placeholder: 'Elige una opción',
        error: 'Elige tu objetivo principal.',
        options: [
          { value: 'fuerza', label: 'Ganar fuerza o músculo' },
          { value: 'grasa', label: 'Perder grasa' },
          { value: 'salud', label: 'Salud y bienestar' },
          { value: 'lesion', label: 'Regresar tras una lesión' },
          { value: 'rendimiento', label: 'Rendimiento deportivo' },
        ],
      },
      injury: {
        label: '¿Tienes alguna lesión actual?',
        options: [
          { value: 'si', label: 'Sí' },
          { value: 'no', label: 'No' },
        ],
      },
      modality: {
        label: 'Modalidad preferida',
        options: [
          { value: 'presencial', label: 'Presencial' },
          { value: 'online', label: 'En línea' },
          { value: 'nose', label: 'Aún no lo sé' },
        ],
      },
      plan: {
        label: 'Plan de interés',
        placeholder: 'Elige una opción',
        options: [
          { value: 'base', label: 'Base' },
          { value: 'online', label: 'Online Coaching' },
          { value: 'integral', label: 'Integral' },
          { value: 'elite', label: 'Élite Clínico' },
        ],
        unknown: { value: 'unknown', label: 'Todavía no decido' },
      },
      message: { label: 'Mensaje', optional: 'opcional', placeholder: 'Algo más que quieras que sepa' },
      required: 'obligatorio',
      submit: 'Abrir WhatsApp con mi mensaje',
      note: 'Se abrirá WhatsApp con tu mensaje listo para enviar. No guardo tus datos en este sitio.',
    },
    compose: {
      greeting: (name) => `Hola Gael, soy ${name} y tengo una pregunta.`,
      goal: 'Objetivo',
      injury: 'Lesión actual',
      modality: 'Modalidad preferida',
      plan: 'Plan de interés',
      message: 'Mensaje',
      closing: '¿Me puedes orientar? Gracias.',
    },
  },
  en: {
    eyebrow: 'Contact',
    titleLead: 'Any questions?',
    titleEmph: 'Write to me.',
    lede: 'To get started, just create your account. If you have a question first, write to me.',
    channels: {
      heading: 'Message me directly',
      whatsapp: {
        label: 'WhatsApp',
        value: 'The fastest way to reach me',
        message: 'Hi Gael, I have a question about your plans.',
      },
      email: { label: 'Email' },
      instagram: { label: 'Instagram' },
      openAria: 'Opens in a new tab',
    },
    location: { label: 'Location', value: 'Ciudad Juárez · In person and online' },
    // PLACEHOLDER: confirm real availability.
    hours: { label: 'Hours', value: 'Mon–Sat · 6:00 am–9:00 pm' },
    form: {
      heading: 'Tell me a little about you',
      intro: 'These details help me prepare for our first conversation.',
      name: { label: 'Name', placeholder: 'Your name', error: 'Enter your name to continue.' },
      goal: {
        label: 'Main goal',
        placeholder: 'Choose an option',
        error: 'Choose your main goal.',
        options: [
          { value: 'fuerza', label: 'Build strength or muscle' },
          { value: 'grasa', label: 'Lose fat' },
          { value: 'salud', label: 'Health and well-being' },
          { value: 'lesion', label: 'Return after an injury' },
          { value: 'rendimiento', label: 'Sports performance' },
        ],
      },
      injury: {
        label: 'Do you have a current injury?',
        options: [
          { value: 'si', label: 'Yes' },
          { value: 'no', label: 'No' },
        ],
      },
      modality: {
        label: 'Preferred format',
        options: [
          { value: 'presencial', label: 'In person' },
          { value: 'online', label: 'Online' },
          { value: 'nose', label: 'Not sure' },
        ],
      },
      plan: {
        label: 'Plan of interest',
        placeholder: 'Choose an option',
        options: [
          { value: 'base', label: 'Base' },
          { value: 'online', label: 'Online Coaching' },
          { value: 'integral', label: 'Integral' },
          { value: 'elite', label: 'Élite Clínico' },
        ],
        unknown: { value: 'unknown', label: 'Not sure yet' },
      },
      message: { label: 'Message', optional: 'optional', placeholder: "Anything else you'd like me to know" },
      required: 'required',
      submit: 'Open WhatsApp with my message',
      note: 'WhatsApp will open with your message ready to send. I don’t store your data on this site.',
    },
    compose: {
      greeting: (name) => `Hi Gael, I'm ${name} and I have a question.`,
      goal: 'Goal',
      injury: 'Current injury',
      modality: 'Preferred format',
      plan: 'Plan of interest',
      message: 'Message',
      closing: 'Can you point me in the right direction? Thanks.',
    },
  },
}

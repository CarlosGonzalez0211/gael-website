import type { Localized } from '../../i18n/LanguageContext'

type FooterContent = {
  tagline: string
  navHeading: string
  contactHeading: string
  langHeading: string
  langAria: Record<'es' | 'en', string>
  whatsapp: string
  whatsappMessage: string
  email: string
  instagram: string
  backToTop: string
  disclaimerLabel: string
  disclaimer: string
  rights: string
  privacy: string
}

export const footerContent: Localized<FooterContent> = {
  es: {
    tagline: 'Entrenador físico certificado',
    navHeading: 'Navegación',
    contactHeading: 'Contacto',
    langHeading: 'Idioma',
    langAria: { es: 'Cambiar el idioma a español', en: 'Cambiar el idioma a inglés' },
    whatsapp: 'WhatsApp',
    whatsappMessage: 'Hola Gael, me gustaría más información sobre tus planes.',
    email: 'Correo',
    instagram: 'Instagram',
    backToTop: 'Volver arriba',
    disclaimerLabel: 'Aviso importante',
    disclaimer:
      'El contenido de este sitio es informativo y no sustituye el consejo, el diagnóstico ni el tratamiento médico. Consulta a tu médico antes de comenzar un programa de ejercicio, sobre todo si tienes lesiones o alguna condición médica.',
    rights: 'Todos los derechos reservados.',
    privacy: 'Aviso de privacidad',
  },
  en: {
    tagline: 'Certified personal trainer',
    navHeading: 'Navigation',
    contactHeading: 'Contact',
    langHeading: 'Language',
    langAria: { es: 'Switch language to Spanish', en: 'Switch language to English' },
    whatsapp: 'WhatsApp',
    whatsappMessage: "Hi Gael, I'd like more information about your plans.",
    email: 'Email',
    instagram: 'Instagram',
    backToTop: 'Back to top',
    disclaimerLabel: 'Important notice',
    disclaimer:
      'The content on this site is informational and doesn’t replace medical advice, diagnosis or treatment. Consult your physician before starting an exercise program, especially if you have injuries or a medical condition.',
    rights: 'All rights reserved.',
    privacy: 'Privacy notice',
  },
}

import type { Localized } from '../i18n/LanguageContext'

/**
 * The guided journey through the page, in order. Section ids are the anchor targets
 * (<Section id=…>) and the order drives the Nav's progress rail.
 * `index` is the step number of each section in the side rail — keep them in sync.
 */
export const journey = [
  { id: 'sobre-mi', index: '01' },
  { id: 'enfoque', index: '02' },
  { id: 'metodo', index: '03' },
  { id: 'conocimiento', index: '04' },
  { id: 'planes', index: '05' },
  { id: 'preguntas', index: '06' },
  { id: 'contacto', index: '07' },
] as const

export type JourneyId = (typeof journey)[number]['id']

export const journeyLabels: Localized<Record<JourneyId, string>> = {
  es: {
    'sobre-mi': 'Sobre mí',
    enfoque: 'Enfoque',
    metodo: 'Método',
    conocimiento: 'Conocimiento',
    planes: 'Planes',
    preguntas: 'Preguntas',
    contacto: 'Contacto',
  },
  en: {
    'sobre-mi': 'About',
    enfoque: 'Approach',
    metodo: 'Method',
    conocimiento: 'Knowledge',
    planes: 'Plans',
    preguntas: 'FAQ',
    contacto: 'Contact',
  },
}

export function journeyIndex(id: JourneyId) {
  return journey.find((j) => j.id === id)!.index
}

import type { Localized } from '../../i18n/LanguageContext'

export type CredentialKey = 'certified' | 'anatomy' | 'injury' | 'nutrition' | 'firstAid'

export type CredentialsContent = {
  ariaLabel: string
  label: string
  items: { key: CredentialKey; title: string; detail: string }[]
}

export const credentialsContent: Localized<CredentialsContent> = {
  es: {
    ariaLabel: 'Formación y enfoque profesional',
    label: 'Formación y enfoque',
    items: [
      {
        key: 'certified',
        title: 'Entrenador físico certificado',
        // PLACEHOLDER: replace with the real certifying body and certification name.
        detail: 'Organismo certificador por confirmar',
      },
      // PLACEHOLDER: confirm Gael has formal training in applied anatomy and biomechanics; otherwise move to an "Enfoque" wording.
      { key: 'anatomy', title: 'Anatomía y biomecánica aplicada', detail: 'Base de cada plan' },
      // PLACEHOLDER: confirm Gael has formal training in injury prevention and return-to-training; otherwise move to an "Enfoque" wording.
      { key: 'injury', title: 'Prevención y readaptación de lesiones', detail: 'Con tu médico o fisioterapeuta' },
      // PLACEHOLDER: confirm Gael has formal training in applied sports nutrition; otherwise move to an "Enfoque" wording.
      { key: 'nutrition', title: 'Nutrición deportiva aplicada', detail: 'Guía y hábitos, no dietas' },
      // PLACEHOLDER: confirm the first aid / CPR certification (and its vigencia) before publishing.
      { key: 'firstAid', title: 'Primeros auxilios y RCP', detail: 'Entrenas con respaldo' },
    ],
  },
  en: {
    ariaLabel: 'Credentials and professional focus',
    label: 'Credentials & focus',
    items: [
      {
        key: 'certified',
        title: 'Certified personal trainer',
        // PLACEHOLDER: replace with the real certifying body and certification name.
        detail: 'Certifying body to be confirmed',
      },
      // PLACEHOLDER: confirm Gael has formal training in applied anatomy and biomechanics; otherwise move to an "Enfoque" wording.
      { key: 'anatomy', title: 'Applied anatomy and biomechanics', detail: 'The base of every plan' },
      // PLACEHOLDER: confirm Gael has formal training in injury prevention and return-to-training; otherwise move to an "Enfoque" wording.
      { key: 'injury', title: 'Injury prevention and return to training', detail: 'Alongside your physician or physiotherapist' },
      // PLACEHOLDER: confirm Gael has formal training in applied sports nutrition; otherwise move to an "Enfoque" wording.
      { key: 'nutrition', title: 'Applied sports nutrition', detail: 'Guidance and habits, not diets' },
      // PLACEHOLDER: confirm the first aid / CPR certification (and its validity) before publishing.
      { key: 'firstAid', title: 'First aid and CPR', detail: 'You train with a safety net' },
    ],
  },
}

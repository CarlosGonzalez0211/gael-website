import type { Localized } from '../i18n/LanguageContext'

/** Document title and meta description, swapped by LanguageProvider when the language changes. Keep in sync with index.html. */
export const metaContent: Localized<{ title: string; description: string }> = {
  es: {
    title: 'Gael Barraza · Entrenador físico certificado',
    description:
      'Entrenamiento personal con base científica: fuerza, nutrición y prevención y readaptación de lesiones. Planes presenciales y en línea con Gael Barraza, entrenador físico certificado.',
  },
  en: {
    title: 'Gael Barraza · Certified personal trainer',
    description:
      'Evidence-based personal training: strength, nutrition guidance and injury prevention with a safe return to training. In person in Ciudad Juárez or online.',
  },
}

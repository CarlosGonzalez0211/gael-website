import type { Localized } from '../../i18n/LanguageContext'

export type HeroContent = {
  title: { line1: string; line2: string }
  lede: string
  ctaPrimary: string
  ctaSecondary: string
  scrollCue: string
}

export const heroContent: Localized<HeroContent> = {
  es: {
    title: { line1: 'Entrena con ciencia.', line2: 'Recupérate con criterio.' },
    lede: 'Entrenamiento, guía nutricional y prevención de lesiones hechos a partir de tus datos, no de modas. Si vienes de una lesión, regresas en coordinación con tu médico o fisioterapeuta. En Ciudad Juárez o en línea.',
    ctaPrimary: 'Crea tu cuenta',
    ctaSecondary: 'Ver planes',
    scrollCue: 'Desplázate',
  },
  en: {
    title: { line1: 'Train with science.', line2: 'Recover wisely.' },
    lede: "Training, nutrition guidance and injury prevention built around your information, not trends. Coming back from an injury? We work alongside your physician or physio. In Ciudad Juárez or online.",
    ctaPrimary: 'Create your account',
    ctaSecondary: 'See plans',
    scrollCue: 'Scroll',
  },
}

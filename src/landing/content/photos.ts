import type { Localized } from '../i18n/LanguageContext'

export type PhotoData = { src: string; width: number; height: number; alt: string }

type PhotoId = 'hero' | 'training' | 'nutrition' | 'method' | 'plans'

/** Stock photos (Unsplash License). The people shown are not Gael or his clients: never caption them as such. */
const files: Record<PhotoId, Omit<PhotoData, 'alt'>> = {
  hero: { src: '/images/hero-running.webp', width: 1600, height: 2400 }, // unsplash.com/photos/H9xlJ23Vx8U
  training: { src: '/images/training-barbell.webp', width: 1600, height: 1068 }, // unsplash.com/photos/h4i9G-de7Po
  nutrition: { src: '/images/nutrition-cooking.webp', width: 1600, height: 1067 }, // unsplash.com/photos/f1krjnOeWDk
  method: { src: '/images/method-dumbbell.webp', width: 1600, height: 1067 }, // unsplash.com/photos/k47w6BeapCs
  plans: { src: '/images/plans-coaching.webp', width: 1600, height: 1067 }, // unsplash.com/photos/wSUlQl8HPYc
}

const build = (alts: Record<PhotoId, string>) =>
  Object.fromEntries(
    (Object.keys(files) as PhotoId[]).map((id) => [id, { ...files[id], alt: alts[id] }]),
  ) as Record<PhotoId, PhotoData>

export const photos: Localized<Record<PhotoId, PhotoData>> = {
  es: build({
    hero: 'Mujer corriendo por una ladera con el sol de la mañana',
    training: 'Mujer haciendo press con barra',
    nutrition: 'Mujer preparando comida en una cocina iluminada',
    method: 'Hombre haciendo curl con mancuerna en un gimnasio',
    plans: 'Entrenador guiando a una mujer en un ejercicio con mancuerna',
  }),
  en: build({
    hero: 'Woman running along a hillside in the morning sun',
    training: 'Woman pressing a barbell',
    nutrition: 'Woman cooking in a sunlit kitchen',
    method: 'Man curling a dumbbell in a gym',
    plans: 'Coach guiding a woman through a dumbbell exercise',
  }),
}

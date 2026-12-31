import type { Localized } from '../../i18n/LanguageContext'

export type NavContent = {
  /** aria-label of the main <nav>. */
  mainLabel: string
  /** aria-label of the wordmark link. */
  homeLabel: string
  cta: string
  login: string
  langGroupLabel: string
  langCodes: { es: string; en: string }
  langSwitchLabels: { es: string; en: string }
  openMenu: string
  closeMenu: string
  menuDialogLabel: string
  railLabel: string
}

export const navContent: Localized<NavContent> = {
  es: {
    mainLabel: 'Navegación principal',
    homeLabel: 'Gael Barraza, ir al inicio',
    cta: 'Crea tu cuenta',
    login: 'Entrar',
    langGroupLabel: 'Idioma',
    langCodes: { es: 'ES', en: 'EN' },
    langSwitchLabels: { es: 'Español', en: 'English' },
    openMenu: 'Abrir menú',
    closeMenu: 'Cerrar menú',
    menuDialogLabel: 'Menú de navegación',
    railLabel: 'Progreso en la página',
  },
  en: {
    mainLabel: 'Main navigation',
    homeLabel: 'Gael Barraza, back to top',
    cta: 'Create your account',
    login: 'Log in',
    langGroupLabel: 'Language',
    langCodes: { es: 'ES', en: 'EN' },
    langSwitchLabels: { es: 'Español', en: 'English' },
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    menuDialogLabel: 'Navigation menu',
    railLabel: 'Page progress',
  },
}

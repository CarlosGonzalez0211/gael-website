import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { metaContent } from '../content/meta'

export type Lang = 'es' | 'en'

/** A piece of content that exists in both languages. Every section's content.ts exports one of these. */
export type Localized<T> = Record<Lang, T>

type LanguageContextValue = {
  lang: Lang
  setLang: (lang: Lang) => void
  toggle: () => void
}

const STORAGE_KEY = 'gb-lang'

const LanguageContext = createContext<LanguageContextValue | null>(null)

function readInitialLang(): Lang {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang')
    if (fromUrl === 'es' || fromUrl === 'en') return fromUrl
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'es' || stored === 'en') return stored
  } catch {
    // storage unavailable — fall through to default
  }
  return 'es'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readInitialLang)

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // ignore
    }
  }, [])

  const toggle = useCallback(() => setLang(lang === 'es' ? 'en' : 'es'), [lang, setLang])

  useEffect(() => {
    document.documentElement.lang = lang === 'es' ? 'es-MX' : 'en'
    const meta = metaContent[lang]
    document.title = meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', meta.title)
  }, [lang])

  const value = useMemo(() => ({ lang, setLang, toggle }), [lang, setLang, toggle])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLang() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLang must be used inside <LanguageProvider>')
  return ctx
}

/** Pick the active-language branch of a Localized<T> object. */
export function useContent<T>(content: Localized<T>): T {
  return content[useLang().lang]
}

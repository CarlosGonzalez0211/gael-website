import { ArrowUp } from '@phosphor-icons/react'
import { Reveal } from '../../components/ui'
import { journey, journeyLabels } from '../../content/navigation'
import { site, whatsappLink } from '../../content/site'
import { useContent, useLang, type Lang } from '../../i18n/LanguageContext'
import { footerContent } from './content'

const linkClass =
  'inline-block py-2.5 text-sm text-paper/90 transition-colors duration-500 ease-clinical hover:text-accent-bright'
const YEAR = new Date().getFullYear()
const headingClass = 'font-mono text-[11px] uppercase tracking-wider text-muted-light'

const langs: readonly { code: Lang; label: string }[] = [
  { code: 'es', label: 'ES' },
  { code: 'en', label: 'EN' },
]

export function Footer() {
  const c = useContent(footerContent)
  const labels = useContent(journeyLabels)
  const { lang, setLang } = useLang()

  return (
    <footer className="relative overflow-hidden border-t border-line-dark bg-ink text-paper">
      <div className="mx-auto w-full max-w-[1240px] px-4 pt-16 md:px-8 md:pt-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-10">
          <Reveal className="md:col-span-5">
            <p className="font-display text-3xl leading-none font-light">{site.name}</p>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-wider text-accent-bright">{c.tagline}</p>
            <div className="mt-8 max-w-md">
              <p className={headingClass}>{c.disclaimerLabel}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-light">{c.disclaimer}</p>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="grid grid-cols-2 gap-x-6 gap-y-10 md:col-span-7 md:grid-cols-3">
            <nav aria-label={c.navHeading}>
              <p className={headingClass}>{c.navHeading}</p>
              <ul className="mt-3 list-none p-0">
                {journey.map((j) => (
                  <li key={j.id}>
                    <a href={`#${j.id}`} className={linkClass}>
                      {labels[j.id]}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p className={headingClass}>{c.contactHeading}</p>
              <ul className="mt-3 list-none p-0">
                <li>
                  <a href={whatsappLink(c.whatsappMessage)} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {c.whatsapp}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${site.email}`} className={linkClass}>
                    {c.email}
                  </a>
                </li>
                <li>
                  <a
                    href={`https://instagram.com/${site.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {c.instagram}
                  </a>
                </li>
              </ul>
            </div>

            <div className="col-span-2 md:col-span-1">
              <p className={headingClass}>{c.langHeading}</p>
              <ul className="mt-3 flex list-none gap-5 p-0 md:block">
                {langs.map((l) => (
                  <li key={l.code}>
                    <button
                      type="button"
                      lang={l.code}
                      aria-label={c.langAria[l.code]}
                      aria-pressed={lang === l.code}
                      onClick={() => setLang(l.code)}
                      className={`inline-flex min-h-11 items-center py-2.5 text-sm transition-colors duration-500 ease-clinical hover:text-accent-bright aria-pressed:text-accent-bright ${
                        lang === l.code ? 'font-semibold underline decoration-accent-bright decoration-1 underline-offset-8' : 'text-paper/90'
                      }`}
                    >
                      {l.label}
                    </button>
                  </li>
                ))}
              </ul>
              <a href="#inicio" className={`${linkClass} mt-4 inline-flex items-center gap-2`}>
                <ArrowUp size={16} weight="light" aria-hidden />
                {c.backToTop}
              </a>
            </div>
          </Reveal>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-line-dark pt-6 text-sm text-muted-light sm:flex-row sm:items-center sm:justify-between">
          <p>
            {'©'} {YEAR} {site.name}. {c.rights}
          </p>
          {/* PLACEHOLDER: set site.privacyUrl once the aviso de privacidad (LFPDPPP) page exists; plain text until then. */}
          {site.privacyUrl ? (
            <a
              href={site.privacyUrl}
              className="inline-block py-2.5 transition-colors duration-500 ease-clinical hover:text-accent-bright"
            >
              {c.privacy}
            </a>
          ) : (
            <span className="inline-block py-2.5">{c.privacy}</span>
          )}
        </div>
      </div>

      {/* Oversized wordmark, cropped at the bottom edge for an editorial finish. */}
      <div aria-hidden className="mx-auto mt-6 w-full max-w-[1240px] px-4 select-none md:px-8">
        <div className="h-[0.62em] overflow-hidden text-[clamp(3rem,14vw,12.5rem)]">
          <p className="font-display leading-none font-light tracking-[-0.04em] whitespace-nowrap text-paper/[0.07]">
            {site.name}
          </p>
        </div>
      </div>
    </footer>
  )
}

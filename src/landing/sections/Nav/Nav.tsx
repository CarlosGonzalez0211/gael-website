import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Button, easeClinical, easeOutSoft } from '../../components/ui'
import { journey, journeyLabels } from '../../content/navigation'
import { site } from '../../content/site'
import { useContent, useLang, type Lang } from '../../i18n/LanguageContext'
import { navContent } from './content'

const LANGS: Lang[] = ['es', 'en']

/** Tracks which [data-section] element currently crosses the middle of the viewport. */
function useActiveSection() {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('[data-section]')
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive((entry.target as HTMLElement).dataset.section ?? null)
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return active
}

function EcgGlyph() {
  return (
    <svg viewBox="0 0 28 16" className="hidden h-4 w-7 text-accent xl:block" fill="none" aria-hidden="true">
      <path
        d="M1 9h6l2.5-6 3.5 11 3-8 1.5 3H27"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Nav() {
  const c = useContent(navContent)
  const labels = useContent(journeyLabels)
  const { lang, setLang } = useLang()
  const reduce = useReducedMotion()
  const active = useActiveSection()

  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const menuRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (latest) => {
    const prev = scrollY.getPrevious() ?? 0
    if (Math.abs(latest - prev) < 4) return
    setHidden(latest > prev && latest > 160)
  })

  // Lock body scroll while the mobile menu is open.
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [open])

  // While the menu is open the page behind it is inert (disclosure pattern, not a modal dialog).
  useEffect(() => {
    if (!open) return
    const bg = [document.querySelector('main'), document.querySelector('footer')].filter(Boolean) as HTMLElement[]
    bg.forEach((el) => (el.inert = true))
    return () => bg.forEach((el) => (el.inert = false))
  }, [open])

  // Escape closes the menu and returns focus to the toggle; Tab is trapped between the toggle and the menu links.
  useEffect(() => {
    if (!open) return
    menuRef.current?.querySelector('a')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
        return
      }
      if (e.key !== 'Tab') return
      const focusable = [toggleRef.current, ...Array.from(menuRef.current?.querySelectorAll<HTMLElement>('a') ?? [])].filter(
        Boolean,
      ) as HTMLElement[]
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const current = document.activeElement
      if (e.shiftKey && current === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && current === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  /** After a menu link closes the overlay, move focus to the section it scrolls to. */
  const focusSection = (id: string) => {
    setOpen(false)
    requestAnimationFrame(() => {
      const el = document.getElementById(id)
      if (!el) return
      if (!el.hasAttribute('tabindex')) el.tabIndex = -1
      el.focus({ preventScroll: true })
    })
  }

  // Close the overlay if the viewport grows past the mobile breakpoint.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setOpen(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const activeIdx = journey.findIndex((j) => j.id === active)
  const railVisible = activeIdx >= 0
  const layoutTransition = reduce ? { duration: 0 } : { duration: 0.5, ease: easeClinical }

  return (
    <>
      <header className="fixed inset-x-4 top-4 z-50 md:inset-x-auto md:left-1/2 md:w-max md:-translate-x-1/2">
        <motion.div
          animate={{ y: hidden && !open ? '-150%' : '0%' }}
          transition={{ duration: reduce ? 0 : 0.5, ease: easeClinical }}
          onFocusCapture={() => setHidden(false)}
        >
          <nav
            aria-label={c.mainLabel}
            className="flex items-center justify-between gap-2 rounded-full bg-paper/75 py-1.5 pr-1.5 pl-4 shadow-soft ring-1 ring-line backdrop-blur-xl md:gap-6 md:pl-5 lg:gap-3 xl:gap-5"
          >
            <a
              href="#inicio"
              aria-label={c.homeLabel}
              onClick={() => setOpen(false)}
              className="flex shrink-0 items-center gap-2 font-display text-lg leading-none font-normal tracking-tight text-ink"
            >
              <EcgGlyph />
              {site.name}
            </a>

            <ul className="hidden items-center gap-0.5 lg:flex">
              {journey.map((j) => {
                const isActive = active === j.id
                return (
                  <li key={j.id}>
                    <a
                      href={`#${j.id}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`relative block rounded-full px-2.5 py-2.5 text-[13px] leading-5 font-medium whitespace-nowrap transition-colors duration-500 ease-clinical xl:px-3 ${
                        isActive ? 'text-accent' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="nav-active-pill"
                          transition={layoutTransition}
                          className="absolute inset-0 rounded-full bg-accent-soft"
                        />
                      )}
                      <span className="relative">{labels[j.id]}</span>
                    </a>
                  </li>
                )
              })}
            </ul>

            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label={c.langGroupLabel}
                className="flex h-11 items-center rounded-full bg-mist/70 p-0.5 ring-1 ring-line"
              >
                {LANGS.map((l) => {
                  const pressed = lang === l
                  return (
                    <button
                      key={l}
                      type="button"
                      aria-pressed={pressed}
                      lang={l}
                      aria-label={c.langSwitchLabels[l]}
                      onClick={() => setLang(l)}
                      className={`relative h-full w-11 rounded-full font-mono text-[11px] font-medium tracking-wider transition-colors duration-500 ease-clinical ${
                        pressed ? 'text-ink' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {pressed && (
                        <motion.span
                          layoutId="nav-lang-pill"
                          transition={layoutTransition}
                          className="absolute inset-0 rounded-full bg-surface shadow-soft ring-1 ring-line"
                        />
                      )}
                      <span className="relative">{c.langCodes[l]}</span>
                    </button>
                  )
                })}
              </div>

              <a
                href={site.loginUrl}
                className="hidden h-11 items-center px-2 text-[13px] font-semibold whitespace-nowrap text-ink transition-colors duration-500 ease-clinical hover:text-accent lg:inline-flex"
              >
                {c.login}
              </a>

              <a
                href={site.signupUrl}
                className="hidden h-11 items-center rounded-full bg-ink px-5 text-[13px] font-semibold whitespace-nowrap text-paper transition-[background-color,transform] duration-500 ease-clinical hover:bg-accent active:scale-[0.98] xl:inline-flex"
              >
                {c.cta}
              </a>

              <button
                ref={toggleRef}
                type="button"
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? c.closeMenu : c.openMenu}
                onClick={() => setOpen((v) => !v)}
                className="relative grid size-11 place-items-center rounded-full bg-ink text-paper lg:hidden"
              >
                <motion.span
                  aria-hidden="true"
                  className="absolute h-[1.5px] w-5 rounded-full bg-current"
                  animate={{ y: open ? 0 : -4, rotate: open ? 45 : 0 }}
                  transition={{ duration: reduce ? 0 : 0.4, ease: easeClinical }}
                />
                <motion.span
                  aria-hidden="true"
                  className="absolute h-[1.5px] w-5 rounded-full bg-current"
                  animate={{ y: open ? 0 : 4, rotate: open ? -45 : 0 }}
                  transition={{ duration: reduce ? 0 : 0.4, ease: easeClinical }}
                />
              </button>
            </div>
          </nav>
        </motion.div>
      </header>

      {/* Mobile overlay lives outside the blurred pill so `fixed inset-0` is relative to the viewport. */}
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            ref={menuRef}
            aria-label={c.menuDialogLabel}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.4, ease: easeClinical }}
            className="fixed inset-0 z-40 overflow-y-auto bg-paper/95 backdrop-blur-2xl lg:hidden"
          >
            <div className="flex min-h-full flex-col justify-between gap-10 px-6 pt-28 pb-10">
              <ul>
                {journey.map((j, i) => (
                  <motion.li
                    key={j.id}
                    initial={{ opacity: 0, y: reduce ? 0 : 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduce ? 0.2 : 0.8, delay: reduce ? 0 : 0.1 + i * 0.05, ease: easeOutSoft }}
                  >
                    <a
                      href={`#${j.id}`}
                      onClick={() => focusSection(j.id)}
                      className="flex min-h-14 items-baseline gap-4 border-b border-line py-3 font-display text-[2rem] leading-none font-light tracking-tight text-ink"
                    >
                      <span className="w-6 font-mono text-[11px] tracking-wider text-muted">{j.index}</span>
                      {labels[j.id]}
                    </a>
                  </motion.li>
                ))}
              </ul>
              <motion.div
                initial={{ opacity: 0, y: reduce ? 0 : 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0.2 : 0.8, delay: reduce ? 0 : 0.1 + journey.length * 0.05, ease: easeOutSoft }}
              >
                <Button href={site.signupUrl} onClick={() => setOpen(false)}>
                  {c.cta}
                </Button>
                <a href={site.loginUrl} className="mt-4 flex min-h-11 items-center text-sm font-semibold text-ink underline underline-offset-8">
                  {c.login}
                </a>
              </motion.div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Guided progress rail: desktop 1440px+ only, hidden while the hero is in view. */}
      <AnimatePresence>
        {railVisible && (
          <motion.nav
            aria-label={c.railLabel}
            initial={{ opacity: 0, x: reduce ? 0 : 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reduce ? 0 : 16 }}
            transition={{ duration: reduce ? 0.2 : 0.6, ease: easeClinical }}
            className="fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 min-[1440px]:block"
          >
            <ul className="relative flex flex-col">
              <li aria-hidden="true" className="pointer-events-none absolute top-4 right-[7px] bottom-4 w-px bg-line-strong">
                <motion.div
                  initial={false}
                  animate={{ scaleY: activeIdx <= 0 ? 0 : activeIdx / (journey.length - 1) }}
                  transition={layoutTransition}
                  className="h-full origin-top bg-accent"
                />
              </li>
              {journey.map((j, i) => {
                const isActive = i === activeIdx
                const passed = i < activeIdx
                return (
                  <li key={j.id} className="relative">
                    <a
                      href={`#${j.id}`}
                      aria-label={labels[j.id]}
                      aria-current={isActive ? 'true' : undefined}
                      className="group relative flex h-8 items-center gap-2"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-full mr-3 rounded-full bg-surface px-3 py-1 text-xs font-medium whitespace-nowrap text-ink shadow-soft ring-1 ring-line translate-x-1 opacity-0 transition-[opacity,transform] duration-500 ease-clinical group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                      >
                        {labels[j.id]}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`font-mono text-[10px] tracking-wider transition-colors duration-500 ease-clinical ${
                          isActive ? 'text-accent' : 'text-muted'
                        }`}
                      >
                        {j.index}
                      </span>
                      <span aria-hidden="true" className="grid size-4 place-items-center">
                        <span
                          className={`size-2 rounded-full ring-1 transition-[transform,background-color] duration-500 ease-clinical ${
                            isActive
                              ? 'scale-150 bg-accent ring-accent/30'
                              : passed
                                ? 'bg-accent/70 ring-transparent'
                                : 'bg-paper ring-line-strong'
                          }`}
                        />
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}

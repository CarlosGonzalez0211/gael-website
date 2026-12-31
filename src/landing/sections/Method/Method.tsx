import { ArrowDown, Barbell, Check, ChartLineUp, ClipboardText, Clock, PencilRuler } from '@phosphor-icons/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { BezelCard, Button, NextLink, Reveal, Section, SectionHeader, Photo } from '../../components/ui'
import { photos } from '../../content/photos'
import { site } from '../../content/site'
import { useContent, useLang } from '../../i18n/LanguageContext'
import { methodContent, type MethodStep } from './content'

/** Pinned sequence only on tablets/desktops tall enough to hold the scene, without reduced motion. */
const PINNED_QUERY = '(min-width: 768px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)'

const stepIcons: ReactNode[] = [
  <ClipboardText key="assessment" size={24} weight="light" />,
  <PencilRuler key="plan" size={24} weight="light" />,
  <Barbell key="training" size={24} weight="light" />,
  <ChartLineUp key="progress" size={24} weight="light" />,
]

/* ------------------------------------------------------------------ */
/* Step card (shared by the static timeline and the pinned sequence)    */
/* ------------------------------------------------------------------ */

type StepCardProps = {
  step: MethodStep
  icon: ReactNode
  getsLabel: string
  /** Two-column body on wide screens (static timeline only). */
  split?: boolean
}

function StepCard({ step, icon, getsLabel, split = false }: StepCardProps) {
  return (
    <BezelCard tone="dark" className="h-full">
      <div className={`p-6 md:p-9 ${split ? 'md:grid md:grid-cols-12 md:gap-10' : ''}`}>
        <div className={split ? 'md:col-span-7' : ''}>
          <div className="flex items-center justify-between gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-accent-bright/10 text-accent-bright">
              {icon}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-accent-bright uppercase">
              <Clock size={14} weight="regular" aria-hidden />
              {step.duration}
            </span>
          </div>
          <h3 className="mt-6 font-display text-3xl leading-[1.05] font-light text-paper md:text-4xl">{step.title}</h3>
          <p className="mt-4 max-w-[60ch] leading-relaxed text-muted-light">{step.body}</p>
        </div>
        <div className={split ? 'mt-8 md:col-span-5 md:mt-1' : 'mt-8'}>
          <p className="font-mono text-[11px] tracking-wider text-muted-light uppercase">{getsLabel}</p>
          <ul className="mt-3 divide-y divide-line-dark border-y border-line-dark">
            {step.gets.map((item) => (
              <li key={item} className="flex items-start gap-3 py-3 text-[15px] leading-snug text-paper/90">
                <Check size={16} weight="regular" aria-hidden className="mt-[3px] shrink-0 text-accent-bright" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </BezelCard>
  )
}

/* ------------------------------------------------------------------ */
/* Method                                                              */
/* ------------------------------------------------------------------ */

export function Method() {
  const c = useContent(methodContent)
  const p = useContent(photos)
  const { lang } = useLang()
  const rootRef = useRef<HTMLDivElement>(null)
  /** Set once GSAP has loaded; lets the `lang` effect refresh ScrollTrigger without importing it. */
  const refreshRef = useRef<(() => void) | null>(null)
  const total = String(c.steps.length).padStart(2, '0')

  // GSAP is an async chunk: it is only fetched when the pinned mode can actually apply
  // (tablet/desktop, no reduced motion) and the section is about to enter the viewport.
  // Until then (and forever on mobile / reduced motion) the static timeline is the DOM.
  useEffect(() => {
    const maybeRoot = rootRef.current
    if (!maybeRoot) return
    const root: HTMLDivElement = maybeRoot

    const mq = window.matchMedia(PINNED_QUERY)
    let disposed = false
    let started = false
    let io: IntersectionObserver | null = null
    let teardown: (() => void) | null = null

    let idleId: number | null = null

    const stopObserving = () => {
      io?.disconnect()
      io = null
      if (idleId !== null) {
        if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId)
        else clearTimeout(idleId)
        idleId = null
      }
    }

    const load = async () => {
      if (started) return
      started = true
      stopObserving()
      mq.removeEventListener('change', syncObserver)

      let gsap: typeof import('gsap').default
      let ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger
      try {
        const [g, st] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
        gsap = g.default
        ScrollTrigger = st.ScrollTrigger
      } catch {
        return // network failure: the static timeline simply stays
      }
      // Unmounted while the chunk was loading: do nothing, leak nothing.
      if (disposed) return

      gsap.registerPlugin(ScrollTrigger)
      refreshRef.current = () => ScrollTrigger.refresh()

      const mm = gsap.matchMedia(root)

      mm.add(PINNED_QUERY, () => {
        const scene = root.querySelector<HTMLElement>('.m-scene')
        if (!scene) return

        // Swap the (default) static timeline for the pinned scene before measuring anything.
        root.dataset.pinned = 'true'

        const pick = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, scene)
        const panels = pick('.m-panel')
        const numbers = pick('.m-num')
        const nodes = pick('.m-node')
        const labels = pick('.m-label')
        const fill = scene.querySelector<HTMLElement>('.m-fill')
        const hint = scene.querySelector<HTMLElement>('.m-hint')
        const count = panels.length

        // Initial states: step 1 is active, the rest wait their turn.
        gsap.set(panels.slice(1), { opacity: 0, y: 36 })
        gsap.set(numbers.slice(1), { opacity: 0, y: 24 })
        gsap.set(nodes.slice(1), { opacity: 0, scale: 0.6 })
        gsap.set(labels, { opacity: 0.4 })
        gsap.set([labels[0], nodes[0]], { opacity: 1 })
        if (fill) gsap.set(fill, { scaleY: 0, transformOrigin: 'top center' })

        // One viewport of scroll per step. Timeline time is measured in steps.
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: scene,
            start: 'top top',
            end: `+=${count * 60}%`,
            pin: true,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })

        if (fill) tl.fromTo(fill, { scaleY: 0 }, { scaleY: 1, duration: count - 1 }, 0)
        if (hint) tl.to(hint, { opacity: 0, duration: 0.25 }, 0.1)

        const fade = 0.3
        for (let i = 1; i < count; i++) {
          const at = i - fade / 2
          tl.to(panels[i - 1], { opacity: 0, y: -36, duration: fade }, at)
            .fromTo(panels[i], { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: fade }, at)
            .to(numbers[i - 1], { opacity: 0, y: -24, duration: fade }, at)
            .fromTo(numbers[i], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: fade }, at)
            .to(nodes[i], { opacity: 1, scale: 1, duration: fade }, at)
            .to(labels[i - 1], { opacity: 0.4, duration: fade }, at)
            .to(labels[i], { opacity: 1, duration: fade }, at)
        }
        // Pad the timeline to exactly `count` steps so the last step gets its full viewport.
        tl.set({}, {}, count)

        return () => {
          delete root.dataset.pinned
        }
      })

      // Web fonts change text height and therefore trigger positions.
      void document.fonts?.ready.then(() => {
        if (!disposed) ScrollTrigger.refresh()
      })

      teardown = () => {
        refreshRef.current = null
        mm.revert()
        delete root.dataset.pinned
      }
    }

    // Watch for the section only while the pinned mode applies.
    function syncObserver() {
      if (started) return
      if (!mq.matches) {
        stopObserving()
        return
      }
      if (io) return
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) void load()
        },
        // Generous margin: start fetching about one viewport before the section appears.
        { rootMargin: '0px 0px 100% 0px' },
      )
      io.observe(root)
      // Also load once the browser is idle after first paint. The pin spacer adds height above
      // everything below Method; it must exist before the visitor smooth-scrolls past (e.g. a nav
      // jump to #planes), otherwise anchor targets shift mid-scroll.
      idleId =
        typeof window.requestIdleCallback === 'function'
          ? window.requestIdleCallback(() => void load(), { timeout: 2500 })
          : (setTimeout(() => void load(), 1500) as unknown as number)
    }

    syncObserver()
    mq.addEventListener('change', syncObserver)

    return () => {
      disposed = true
      stopObserving()
      mq.removeEventListener('change', syncObserver)
      teardown?.()
      teardown = null
    }
  }, [])

  // A language switch changes text height across the page; recompute pin positions.
  useEffect(() => {
    const id = window.setTimeout(() => refreshRef.current?.(), 150)
    return () => window.clearTimeout(id)
  }, [lang])

  return (
    <Section id="metodo" tone="ink">
      {/* Faint clinical grid, masked to a soft glow */}
      <div
        aria-hidden
        className="bg-clinical-grid-dark pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_65%_55%_at_75%_25%,black,transparent)]"
      />

      <div className="relative z-10">
        <SectionHeader
          tone="dark"
          title={
            <>
              {c.titleLead} <span className="text-accent-bright">{c.titleAccent}</span>
            </>
          }
          lede={c.lede}
        />

        <Reveal className="mb-10 md:mb-14">
          <Photo photo={p.method} className="aspect-[4/3] rounded-[2rem] md:aspect-[21/9]" />
        </Reveal>

        <div ref={rootRef} className="group/m">
          {/* Default DOM: plain vertical timeline (mobile, reduced motion, or if GSAP never runs). */}
          <div className="relative max-w-5xl group-data-[pinned]/m:hidden">
            <span
              aria-hidden
              className="absolute top-6 bottom-6 left-5 w-px bg-gradient-to-b from-accent-bright/60 via-white/15 to-white/5"
            />
            <ol className="space-y-6">
              {c.steps.map((step, i) => (
                <li key={step.number} className="relative pl-14">
                  <span className="absolute top-5 left-0 grid size-10 place-items-center rounded-full bg-ink font-mono text-[11px] text-accent-bright ring-1 ring-accent-bright/50">
                    {step.number}
                  </span>
                  <Reveal delay={0.05 * i}>
                    <StepCard step={step} icon={stepIcons[i]} getsLabel={c.getsLabel} split />
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>

          {/* Enhanced DOM: pinned, scroll-scrubbed sequence. Hidden until GSAP opts in. */}
          <div className="m-scene hidden h-[100dvh] group-data-[pinned]/m:block">
            <div className="grid h-full grid-cols-12 items-center gap-10 pt-20 pb-8">
              <div className="col-span-4">
                <div aria-hidden className="grid">
                  {c.steps.map((step) => (
                    <span
                      key={step.number}
                      className="m-num col-start-1 row-start-1 font-display text-[9rem] leading-[0.85] font-light text-accent-bright tabular"
                    >
                      {step.number}
                    </span>
                  ))}
                </div>
                <p aria-hidden className="mt-3 font-mono text-[11px] tracking-wider text-muted-light uppercase">
                  / {total}
                </p>

                <div role="group" aria-label={c.progressLabel} className="relative mt-10 h-[clamp(220px,36dvh,360px)]">
                  <span aria-hidden className="absolute top-4 bottom-4 left-[15px] w-0.5 bg-white/10" />
                  <span
                    aria-hidden
                    className="m-fill absolute top-4 bottom-4 left-[15px] w-0.5 origin-top scale-y-0 bg-accent-bright"
                  />
                  <ol className="absolute inset-0 flex flex-col justify-between">
                    {c.steps.map((step) => (
                      <li key={step.number} className="flex items-center gap-4">
                        <span className="relative grid size-8 shrink-0 place-items-center rounded-full bg-ink ring-1 ring-white/15">
                          <span aria-hidden className="size-1.5 rounded-full bg-white/30" />
                          <span
                            aria-hidden
                            className="m-node absolute inset-0 grid place-items-center rounded-full bg-accent-bright/15 opacity-0 ring-1 ring-accent-bright"
                          >
                            <span className="size-2 rounded-full bg-accent-bright shadow-[0_0_12px_var(--color-accent-bright)]" />
                          </span>
                        </span>
                        <span className="m-label text-sm text-paper">
                          <span className="mr-2 font-mono text-[11px] text-accent-bright">{step.number}</span>
                          {step.title}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                <p
                  aria-hidden
                  className="m-hint mt-8 flex items-center gap-2 font-mono text-[11px] tracking-wider text-muted-light uppercase"
                >
                  <ArrowDown size={14} weight="light" />
                  {c.scrollHint}
                </p>
              </div>

              <div className="col-span-8 grid">
                {c.steps.map((step, i) => (
                  <div key={step.number} className="m-panel col-start-1 row-start-1">
                    <StepCard step={step} icon={stepIcons[i]} getsLabel={c.getsLabel} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-8 max-w-[65ch] font-mono text-[11px] tracking-wider text-muted-light uppercase">
            {c.cadenceNote}
          </p>
        </div>

        <Reveal className="mt-20 grid grid-cols-1 items-end gap-8 border-t border-line-dark pt-12 md:mt-28 md:grid-cols-12 md:gap-10">
          <p className="font-display text-3xl leading-[1.1] font-light text-paper md:col-span-7 md:text-4xl">
            {c.closing}
          </p>
          <div className="flex flex-col items-start gap-4 md:col-span-5 md:items-end">
            <Button href={site.signupUrl} variant="onDark">
              {c.cta}
            </Button>
            <NextLink href="#conocimiento" tone="dark">
              {c.explore}
            </NextLink>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}

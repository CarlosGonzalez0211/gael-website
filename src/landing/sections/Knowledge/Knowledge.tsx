import { useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Barbell, Check, FirstAidKit, Info, Leaf, Plus, Target } from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { BezelCard, Button, Reveal, Section, SectionHeader, easeClinical, easeOutSoft } from '../../components/ui'
import { useContent } from '../../i18n/LanguageContext'
import { knowledgeContent, type DomainId, type KnowledgeDomain, type KnowledgeContent } from './content'

const domainIcons: Record<DomainId, Icon> = {
  strength: Barbell,
  nutrition: Leaf,
  injuries: FirstAidKit,
}

const tabId = (id: DomainId) => `knowledge-tab-${id}`
const panelId = (id: DomainId) => `knowledge-panel-${id}`

export function Knowledge() {
  const c = useContent(knowledgeContent)
  const reduce = useReducedMotion()
  const [activeIndex, setActiveIndex] = useState(0)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const active = c.domains[activeIndex]

  /** Switch tab. The panel collapses while swapping, so bring the tablist back into view if the page jumped above it. */
  function select(next: number, focus: boolean) {
    setActiveIndex(next)
    const el = tabRefs.current[next]
    if (!el) return
    if (focus) el.focus({ preventScroll: true })
    if (el.getBoundingClientRect().top < 96) el.scrollIntoView({ block: 'nearest' })
  }

  function onTabKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const last = c.domains.length - 1
    let next: number | null = null
    if (e.key === 'ArrowRight') next = activeIndex === last ? 0 : activeIndex + 1
    else if (e.key === 'ArrowLeft') next = activeIndex === 0 ? last : activeIndex - 1
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = last
    if (next === null) return
    e.preventDefault()
    select(next, true)
  }

  return (
    <Section id="conocimiento" tone="paper">
      <SectionHeader title={c.title} lede={c.lede} />

      <Reveal className="mb-10 md:mb-14">
        <div
          role="tablist"
          aria-label={c.tablistLabel}
          aria-orientation="horizontal"
          onKeyDown={onTabKeyDown}
          className="flex w-full snap-x snap-mandatory gap-1 overflow-x-auto rounded-full bg-mist p-1 ring-1 ring-line [scrollbar-width:none] sm:inline-flex sm:w-auto [&::-webkit-scrollbar]:hidden"
        >
          {c.domains.map((d, i) => {
            const isActive = i === activeIndex
            const DomainIcon = domainIcons[d.id]
            return (
              <button
                key={d.id}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                id={tabId(d.id)}
                role="tab"
                type="button"
                aria-selected={isActive}
                aria-controls={isActive ? panelId(d.id) : undefined}
                tabIndex={isActive ? 0 : -1}
                onClick={() => select(i, false)}
                className={`relative flex min-h-11 flex-1 snap-start items-center justify-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-500 ease-clinical focus-visible:outline-offset-0 sm:flex-none sm:px-6 ${
                  isActive ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="knowledge-tab-pill"
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-surface shadow-soft"
                    transition={reduce ? { duration: 0 } : { duration: 0.6, ease: easeClinical }}
                  />
                )}
                <DomainIcon size={18} weight="light" className="relative z-10 shrink-0" aria-hidden="true" />
                <span className="relative z-10 sm:hidden">{d.tabShort}</span>
                <span className="relative z-10 hidden sm:inline">{d.tab}</span>
              </button>
            )
          })}
        </div>
      </Reveal>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active.id}
          id={panelId(active.id)}
          role="tabpanel"
          aria-labelledby={tabId(active.id)}
          tabIndex={0}
          initial={{ opacity: 0, y: reduce ? 0 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : -8 }}
          transition={{ duration: reduce ? 0.25 : 0.5, ease: easeOutSoft }}
          className="grid grid-cols-1 gap-8 md:min-h-[40rem] md:grid-cols-12 md:gap-10"
        >
          <DomainPanel domain={active} c={c} reduce={!!reduce} />
        </motion.div>
      </AnimatePresence>

      <Reveal className="mt-14 md:mt-20">
        <div className="grid grid-cols-1 items-center gap-6 rounded-[2rem] bg-mist/60 p-6 ring-1 ring-line md:grid-cols-12 md:gap-10 md:p-8">
          <div className="flex gap-4 md:col-span-8">
            <Info size={22} weight="light" className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
            <div>
              <p className="font-mono text-[11px] tracking-wider text-muted uppercase">{c.disclaimerTitle}</p>
              <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-muted">{c.disclaimer}</p>
            </div>
          </div>
          <div className="md:col-span-4 md:justify-self-end">
            <Button href="#planes">{c.ctaLabel}</Button>
          </div>
        </div>
      </Reveal>
    </Section>
  )
}

type DomainPanelProps = {
  domain: KnowledgeDomain
  c: KnowledgeContent
  reduce: boolean
}

/** One tab panel: sticky summary card on the left, topic accordion on the right. Remounts per tab, so the first topic opens each time. */
function DomainPanel({ domain, c, reduce }: DomainPanelProps) {
  const [open, setOpen] = useState<number>(0)

  return (
    <>
      <div className="md:col-span-4">
        <BezelCard className="md:sticky md:top-28" innerClassName="p-6 md:p-8">
          <p className="font-mono text-[11px] tracking-wider text-muted uppercase">{c.quickRefs}</p>
          <h3 className="mt-3 font-display text-3xl leading-[1.05] font-light md:text-[2.25rem]">{domain.title}</h3>
          <p className="mt-4 text-sm leading-relaxed text-muted">{domain.intro}</p>

          <dl className="mt-6 divide-y divide-line border-y border-line">
            {domain.stats.map((s) => (
              <div key={s.label} className="py-4">
                <dt className="flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-medium tracking-tight text-accent tabular">{s.value}</span>
                  {s.unit && <span className="font-mono text-[11px] tracking-wider text-muted uppercase">{s.unit}</span>}
                </dt>
                <dd className="mt-1 text-sm leading-snug text-muted">{s.label}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-5 flex items-start gap-2 font-mono text-[11px] leading-snug tracking-wider text-muted uppercase">
            <Info size={14} weight="regular" className="mt-px shrink-0" aria-hidden="true" />
            {c.guideNote}
          </p>
        </BezelCard>
      </div>

      <div className="md:col-span-8">
        <ul aria-label={c.topicsLabel} className="divide-y divide-line border-y border-line">
          {domain.topics.map((topic, i) => {
            const isOpen = open === i
            const base = `knowledge-${domain.id}-${i}`
            const num = String(i + 1).padStart(2, '0')
            return (
              <li key={base}>
                <h4 className="m-0">
                  <button
                    type="button"
                    id={`${base}-btn`}
                    aria-expanded={isOpen}
                    aria-controls={`${base}-region`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="group flex min-h-11 w-full items-start gap-4 py-6 text-left md:gap-6 md:py-7"
                  >
                    <span
                      className={`mt-2 w-10 shrink-0 font-mono text-[11px] tracking-wider uppercase transition-colors duration-500 ease-clinical ${
                        isOpen ? 'text-accent' : 'text-muted'
                      }`}
                    >
                      {domain.prefix}.{num}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-xl leading-snug font-light tracking-tight md:text-2xl">
                        {topic.title}
                      </span>
                      <span className="mt-1.5 block text-sm leading-relaxed text-muted">{topic.summary}</span>
                    </span>
                    <motion.span
                      aria-hidden="true"
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: reduce ? 0 : 0.5, ease: easeClinical }}
                      className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-full ring-1 transition-colors duration-500 ease-clinical ${
                        isOpen ? 'bg-ink text-paper ring-ink' : 'bg-surface text-ink ring-line-strong group-hover:ring-ink/30'
                      }`}
                    >
                      <Plus size={16} weight="regular" />
                    </motion.span>
                  </button>
                </h4>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`${base}-region`}
                      role="region"
                      aria-labelledby={`${base}-btn`}
                      initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduce ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: reduce ? 0.2 : 0.5, ease: easeClinical }}
                      className="overflow-hidden"
                    >
                      <div className="pb-8 md:pl-16">
                        <div className="space-y-4 text-[15px] leading-relaxed text-muted">
                          {topic.paragraphs.map((p) => (
                            <p key={p} className="max-w-[65ch]">
                              {p}
                            </p>
                          ))}
                        </div>

                        <div className="mt-6 rounded-2xl bg-accent-soft p-5 md:p-6">
                          <p className="flex items-center gap-2 font-mono text-[11px] tracking-wider text-accent uppercase">
                            <Target size={16} weight="regular" aria-hidden="true" />
                            {c.applyLabel}
                          </p>
                          <p className="mt-2.5 max-w-[65ch] text-[15px] leading-relaxed text-ink">{topic.apply}</p>
                        </div>

                        <ul aria-label={c.pointsLabel} className="mt-6 space-y-2.5">
                          {topic.points.map((pt) => (
                            <li key={pt} className="flex items-start gap-3 text-sm leading-relaxed text-ink">
                              <Check size={16} weight="regular" className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}

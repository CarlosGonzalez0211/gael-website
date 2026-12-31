import { BookOpenText, ChartLineUp, ClipboardText, Target, type Icon } from '@phosphor-icons/react'
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useEffect, useRef } from 'react'
import { BezelCard, NextLink, Portrait, Reveal, Section, easeOutSoft } from '../../components/ui'
import { site } from '../../content/site'
import { useContent } from '../../i18n/LanguageContext'
import { aboutContent } from './content'

const principleIcons: Icon[] = [ClipboardText, ChartLineUp, Target, BookOpenText]

/** Counts from 0 to `to` when it enters the viewport. Renders the final value immediately under reduced motion. */
function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduce = useReducedMotion()
  const mv = useMotionValue(reduce ? to : 0)
  const rounded = useTransform(mv, (v) => Math.round(v))

  useEffect(() => {
    if (!inView) return
    if (reduce) {
      mv.set(to)
      return
    }
    const controls = animate(mv, to, { duration: 1.6, ease: easeOutSoft })
    return () => controls.stop()
  }, [inView, reduce, to, mv])

  return (
    <motion.span ref={ref} aria-hidden="true" className="tabular">
      {rounded}
    </motion.span>
  )
}

export function About() {
  const c = useContent(aboutContent)

  return (
    <Section id="sobre-mi" tone="paper">
      <div className="grid grid-cols-1 items-start gap-12 md:grid-cols-12 md:gap-10 lg:gap-16">
        {/* Left: sticky portrait + caption */}
        <div className="flex flex-col gap-4 md:sticky md:top-28 md:col-span-5">
          <Portrait
            src={site.portraitAlt}
            alt={c.portraitAlt}
            fallback={null}
            className="aspect-[3/4] w-full rounded-[2rem] object-[50%_18%] shadow-soft"
          />
          <Reveal delay={0.1}>
            <BezelCard innerClassName="px-5 py-4">
              <dl className="divide-y divide-line">
                {c.details.map((d) => (
                  <div key={d.label} className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
                    <dt className="font-mono text-[11px] tracking-wider text-muted uppercase">{d.label}</dt>
                    <dd className="text-right text-sm font-medium text-ink">{d.value}</dd>
                  </div>
                ))}
              </dl>
            </BezelCard>
          </Reveal>
        </div>

        {/* Right: narrative */}
        <div className="md:col-span-7">
          <Reveal>
            <h2 className="text-[2.5rem] leading-[1.02] font-light md:text-5xl lg:text-6xl">{c.title}</h2>
          </Reveal>

          <div className="mt-10 flex max-w-[65ch] flex-col gap-5">
            {c.paragraphs.map((p, i) => (
              <Reveal key={i} delay={0.05 * i}>
                <p className={i === 0 ? 'text-lg leading-relaxed text-ink/85 md:text-xl' : 'leading-relaxed text-muted md:text-lg'}>
                  {p}
                </p>
              </Reveal>
            ))}
          </div>

          {/* Principles */}
          <div className="mt-16 md:mt-20">
            <Reveal>
              <p className="flex items-center gap-3 font-mono text-[11px] tracking-wider text-muted uppercase">
                <span className="h-px w-8 bg-accent/50" aria-hidden="true" />
                {c.principlesLabel}
              </p>
            </Reveal>
            <ol className="mt-6 grid gap-4 sm:grid-cols-2">
              {c.principles.map((p, i) => {
                const PIcon = principleIcons[i]
                return (
                  <Reveal as="li" key={p.title} delay={0.07 * i} y={20}>
                    <BezelCard className="h-full" innerClassName="flex h-full flex-col p-5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] tracking-wider text-muted">0{i + 1}</span>
                        <PIcon size={24} weight="light" className="text-accent" aria-hidden />
                      </div>
                      <h3 className="mt-6 text-xl leading-tight font-normal">{p.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{p.text}</p>
                    </BezelCard>
                  </Reveal>
                )
              })}
            </ol>
          </div>

          {/* Stats */}
          <ul className="mt-16 grid grid-cols-3 divide-x divide-line border-y border-line md:mt-20">
            {c.stats.map((s, i) => (
              <Reveal as="li" key={s.unit} delay={0.08 * i} y={16} className="px-3 py-6 first:pl-0 last:pr-0 sm:px-5">
                <div>
                  <span className="font-display text-4xl leading-none font-light text-ink sm:text-5xl">
                    {s.prefix}
                    <CountUp to={s.value} />
                    <span className="sr-only">{s.value}</span>
                  </span>
                  <span className="mt-2 block font-mono text-[11px] tracking-wider text-accent uppercase">{s.unit}</span>
                </div>
                <p className="mt-1 text-xs leading-snug text-muted sm:text-sm">{s.label}</p>
              </Reveal>
            ))}
          </ul>

          {/* Guide to the next section */}
          <Reveal delay={0.1} className="mt-10">
            <NextLink href="#enfoque">{c.link}</NextLink>
          </Reveal>
        </div>
      </div>
    </Section>
  )
}

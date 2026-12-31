import { CaretDown, Check, DeviceMobile, MapPin, Users, VideoCamera } from '@phosphor-icons/react'
import { motion, useReducedMotion } from 'motion/react'
import { useId, useState, type ComponentType } from 'react'
import { BezelCard, Button, NextLink, Reveal, Section, SectionHeader, easeClinical, Photo } from '../../components/ui'
import { photos } from '../../content/photos'
import { whatsappLink } from '../../content/site'
import { useContent } from '../../i18n/LanguageContext'
import { plansContent, tierMeta, tierOrder, type ModalityKind } from './content'

const modalityIcon: Record<ModalityKind, ComponentType<{ size?: number; weight?: 'light' | 'regular' }>> = {
  digital: DeviceMobile,
  online: VideoCamera,
  hybrid: Users,
  inperson: MapPin,
}

/** Four-segment "intensity of guidance" meter. */
function LevelMeter({ level, label, aria, dark }: { level: number; label: string; aria: string; dark: boolean }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-wider">
        <span className={dark ? 'text-muted-light' : 'text-muted'}>{label}</span>
        <span className={`tabular ${dark ? 'text-accent-bright' : 'text-accent'}`}>{level}/4</span>
      </div>
      <div role="img" aria-label={aria} className="mt-2.5 grid grid-cols-4 gap-1">
        {[1, 2, 3, 4].map((n) => (
          <span
            key={n}
            className={`h-1 rounded-full ${
              n <= level ? (dark ? 'bg-accent-bright' : 'bg-accent') : dark ? 'bg-white/15' : 'bg-ink/10'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

export function Plans() {
  const c = useContent(plansContent)
  const p = useContent(photos)
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const tableId = useId()
  const fmt = new Intl.NumberFormat(c.locale)

  return (
    <Section id="planes" tone="surface">
      <SectionHeader title={c.title} lede={c.lede} />

      <Reveal className="mb-10 md:mb-14">
        <Photo photo={p.plans} className="aspect-[4/3] rounded-[2rem] md:aspect-[21/9]" />
      </Reveal>

      {/* Tier ladder: 4 cols on xl, 2x2 on md, stacked on mobile. Integral is inverted and taller. */}
      <ul className="grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-2 xl:grid-cols-4 xl:items-stretch xl:gap-4 xl:py-4">
        {c.tiers.map((tier, i) => {
          const meta = tierMeta[tier.id]
          const featured = tier.id === 'integral'
          const Icon = modalityIcon[meta.modality]
          const dark = featured
          const cardTone = featured ? 'dark' : tier.id === 'elite' ? 'accent' : 'light'
          const aria = c.levelAria.replace('{n}', String(meta.level)).replace('{max}', '4')

          return (
            <Reveal key={tier.id} as="li" delay={i * 0.08} className={`relative h-full ${featured ? 'xl:-my-4' : ''}`}>
              <div className="h-full">
                <BezelCard
                  tone={cardTone}
                  className="h-full"
                  innerClassName={`flex flex-col p-6 md:p-7 ${featured ? 'xl:py-10' : ''} ${dark ? 'text-paper' : 'text-ink'}`}
                >
                  {featured && (
                    <p className="mb-4 text-sm font-semibold text-accent-bright">{c.recommended}</p>
                  )}
                  <LevelMeter level={meta.level} label={c.levelLabel} aria={aria} dark={dark} />

                  <h3 className="mt-7 text-3xl leading-none font-light">{tier.name}</h3>
                  <p className={`mt-3 min-h-[3.75rem] xl:min-h-[6.75rem] text-sm leading-relaxed ${dark ? 'text-muted-light' : 'text-muted'}`}>
                    {tier.bestFor}
                  </p>

                  <div className="mt-6">
                    <p className="flex items-start gap-1">
                      <span className={`mt-2 font-display text-xl font-light ${dark ? 'text-accent-bright' : 'text-accent'}`}>$</span>
                      <span
                        className={`tabular font-display text-5xl leading-none font-light tracking-tight ${dark ? 'text-accent-bright' : 'text-ink'}`}
                      >
                        {fmt.format(meta.price)}
                      </span>
                    </p>
                    <p className={`mt-2 font-mono text-[11px] uppercase tracking-wider ${dark ? 'text-muted-light' : 'text-muted'}`}>
                      {c.currencySuffix}
                    </p>
                  </div>

                  <span
                    className={`mt-5 inline-flex w-fit items-center gap-2 text-xs font-medium ${dark ? 'text-paper' : 'text-ink'}`}
                  >
                    <Icon size={15} weight="regular" />
                    {tier.modality}
                  </span>

                  <div className={`my-6 h-px ${dark ? 'bg-line-dark' : 'bg-line'}`} />

                  <p className={`font-mono text-[11px] uppercase tracking-wider ${dark ? 'text-muted-light' : 'text-muted'}`}>
                    {tier.lead}
                  </p>
                  <ul className="mt-4 flex list-none flex-col gap-3 p-0">
                    {tier.features.map((f) => (
                      <li key={f} className={`flex gap-3 text-sm leading-relaxed ${dark ? 'text-paper/90' : 'text-ink/90'}`}>
                        <Check
                          size={16}
                          weight="regular"
                          aria-hidden
                          className={`mt-0.5 shrink-0 ${dark ? 'text-accent-bright' : 'text-accent'}`}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-8">
                    <Button
                      href={whatsappLink(tier.waMessage)}
                      external
                      variant={featured ? 'onDark' : tier.id === 'elite' ? 'primary' : 'secondary'}
                      className="w-full justify-between"
                    >
                      {tier.cta}
                      <span className="sr-only">: {tier.name}</span>
                    </Button>
                  </div>
                </BezelCard>
              </div>
            </Reveal>
          )
        })}
      </ul>

      {/* Comparison toggle */}
      <Reveal className="mt-14 md:mt-20">
        <div className="flex items-center justify-between gap-6 border-t border-line pt-6">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={tableId}
            onClick={() => setOpen((v) => !v)}
            className="group inline-flex min-h-11 items-center gap-3 rounded-full text-base font-semibold text-ink"
          >
            <span className="underline decoration-line-strong decoration-1 underline-offset-8 transition-colors duration-500 ease-clinical group-hover:decoration-accent">
              {open ? c.compare.close : c.compare.open}
            </span>
            <span className="grid size-9 place-items-center rounded-full bg-ink text-paper">
              <CaretDown
                size={16}
                weight="regular"
                aria-hidden
                className={`transition-transform duration-500 ease-clinical ${open ? 'rotate-180' : ''}`}
              />
            </span>
          </button>
        </div>

        <motion.div
          id={tableId}
          initial={false}
          animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.7, ease: easeClinical }}
          className="overflow-hidden"
          inert={!open}
          aria-hidden={!open}
        >
          <div className="pt-8">
            <div className="rounded-3xl bg-surface ring-1 ring-line">
              <div className="relative overflow-x-auto rounded-3xl">
                <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left text-sm">
                  <caption className="sr-only">{c.compare.caption}</caption>
                  <thead>
                    <tr>
                      <th
                        scope="col"
                        className="sticky left-0 z-10 w-44 bg-surface px-4 py-5 font-mono text-[11px] font-normal uppercase tracking-wider text-muted md:w-auto md:px-6"
                      >
                        {c.compare.featureHeader}
                      </th>
                      {c.tiers.map((t) => (
                        <th
                          key={t.id}
                          scope="col"
                          className={`px-3 py-5 text-center font-display text-lg font-light md:px-4 ${
                            t.id === 'integral' ? 'bg-accent-soft/60 text-accent' : 'text-ink'
                          }`}
                        >
                          {t.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {c.compare.rows.map((row) => (
                      <tr key={row.label}>
                        <th
                          scope="row"
                          className="sticky left-0 z-10 border-t border-line bg-surface px-4 py-4 text-left font-normal leading-snug text-ink md:px-6"
                        >
                          {row.label}
                        </th>
                        {tierOrder.map((id, idx) => {
                          const cell = row.cells[idx]
                          return (
                            <td
                              key={id}
                              className={`border-t border-line px-3 py-4 text-center md:px-4 ${
                                id === 'integral' ? 'bg-accent-soft/60' : ''
                              }`}
                            >
                              {cell === true ? (
                                <>
                                  <Check size={18} weight="light" aria-hidden className="mx-auto text-accent" />
                                  <span className="sr-only">{c.compare.included}</span>
                                </>
                              ) : cell === false ? (
                                <>
                                  <span aria-hidden className="text-muted/60">
                                    {'—'}
                                  </span>
                                  <span className="sr-only">{c.compare.notIncluded}</span>
                                </>
                              ) : (
                                <span className="tabular text-ink">{cell}</span>
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </motion.div>
      </Reveal>

      {/* Commercial terms */}
      <Reveal className="mt-12 md:mt-16" delay={0.05}>
        <div className="flex flex-col gap-2 border-t border-line pt-8 text-sm leading-relaxed text-muted">
          <p>{c.footnote.taxNote}</p>
          <p>{c.footnote.policy}</p>
        </div>
        <NextLink href="#preguntas" className="mt-10">
          {c.next}
        </NextLink>
      </Reveal>
    </Section>
  )
}

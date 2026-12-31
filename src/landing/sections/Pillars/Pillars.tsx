import { Barbell, Check, FirstAidKit, Info, Leaf } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { BezelCard, NextLink, Photo, Reveal, Section, SectionHeader } from '../../components/ui'
import { photos, type PhotoData } from '../../content/photos'
import { useContent } from '../../i18n/LanguageContext'
import { pillarsContent, type PillarCopy } from './content'
import { MacroRing, ProgressionChart, RomGauge } from './Visuals'

type PillarCardProps = {
  copy: PillarCopy
  icon: ReactNode
  visual: ReactNode
  photo?: PhotoData
  /** Large variant (training): bigger type, ruled list rows. */
  featured?: boolean
}

function PillarCard({ copy, icon, visual, photo, featured = false }: PillarCardProps) {
  return (
    <BezelCard className="h-full">
      <div className={`flex h-full flex-col gap-6 p-6 md:p-8 ${featured ? 'lg:p-10' : ''}`}>
        {photo && <Photo photo={photo} className="aspect-[16/9] rounded-2xl" />}

        <div className="flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">{icon}</span>
          <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
            <span className="text-accent">{copy.index}</span>
            <span aria-hidden className="mx-2 text-muted/50">
              /
            </span>
            {copy.kicker}
          </p>
        </div>

        <div>
          <h3
            className={`font-display leading-[1.04] font-light text-ink ${featured ? 'text-4xl md:text-5xl' : 'text-3xl md:text-4xl'}`}
          >
            {copy.title}
          </h3>
          <p className={`mt-4 leading-relaxed text-muted ${featured ? 'max-w-[58ch] md:text-[17px]' : 'text-[15px]'}`}>
            {copy.description}
          </p>
        </div>

        <div className={featured ? 'flex min-h-0 flex-1 flex-col' : ''}>{visual}</div>

        <div>
          <p className="mb-3 font-mono text-[11px] tracking-wider text-muted uppercase">{copy.includesLabel}</p>
          <ul className={featured ? 'divide-y divide-line border-y border-line' : 'space-y-2.5'}>
            {copy.includes.map((item) => (
              <li
                key={item}
                className={`flex items-start gap-3 text-ink/85 ${featured ? 'py-3 text-[15px]' : 'text-sm leading-relaxed'}`}
              >
                <Check size={16} weight="regular" aria-hidden className="mt-[3px] shrink-0 text-accent" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </BezelCard>
  )
}

export function Pillars() {
  const c = useContent(pillarsContent)
  const p = useContent(photos)
  const tag = c.visuals.illustrative

  return (
    <Section id="enfoque" tone="surface">
      <SectionHeader
        title={
          <>
            {c.titleLead} <span className="text-accent">{c.titleAccent}</span>
          </>
        }
        lede={c.lede}
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
        <Reveal className="h-full md:col-span-2 lg:col-span-7 lg:row-span-2">
          <PillarCard
            featured
            photo={p.training}
            copy={c.training}
            icon={<Barbell size={26} weight="light" />}
            visual={<ProgressionChart copy={c.visuals.training} tag={tag} />}
          />
        </Reveal>
        <Reveal delay={0.1} className="h-full lg:col-span-5">
          <PillarCard
            copy={c.nutrition}
            photo={p.nutrition}
            icon={<Leaf size={26} weight="light" />}
            visual={<MacroRing copy={c.visuals.nutrition} tag={tag} />}
          />
        </Reveal>
        <Reveal delay={0.2} className="h-full lg:col-span-5">
          <PillarCard
            copy={c.injuries}
            icon={<FirstAidKit size={26} weight="light" />}
            visual={<RomGauge copy={c.visuals.injuries} tag={tag} />}
          />
        </Reveal>
      </div>

      <Reveal delay={0.1} className="mt-10 md:mt-12">
        <p className="flex max-w-3xl items-start gap-3 text-sm leading-relaxed text-muted">
          <Info size={18} weight="light" aria-hidden className="mt-0.5 shrink-0 text-accent" />
          <span>{c.disclaimer}</span>
        </p>
        <NextLink href="#metodo" className="mt-8">
          {c.next}
        </NextLink>
      </Reveal>
    </Section>
  )
}

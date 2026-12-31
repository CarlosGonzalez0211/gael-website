import { Reveal } from '../../components/ui'
import { useContent } from '../../i18n/LanguageContext'
import { credentialsContent, type CredentialKey } from './content'

/** Stock photos (Unsplash License), one per area. Nobody shown is Gael or a client. */
const photos: Record<CredentialKey, { src: string; position: string }> = {
  certified: { src: '/images/area-certified.webp', position: 'object-center' }, // unsplash.com/photos/eXcF6L9pEug
  anatomy: { src: '/images/area-anatomy.webp', position: 'object-[50%_35%]' }, // unsplash.com/photos/YFeoyqrFsGA
  injury: { src: '/images/area-injury.webp', position: 'object-[50%_45%]' }, // unsplash.com/photos/CBHwsbwpTKA
  nutrition: { src: '/images/area-nutrition.webp', position: 'object-[50%_65%]' }, // unsplash.com/photos/7ueMRO6sXlE
  firstAid: { src: '/images/area-first-aid.webp', position: 'object-[50%_60%]' }, // unsplash.com/photos/4ucA7WlM4Fo
}

/** Thin trust strip right under the hero. Static row with staggered reveal (no marquee). */
export function Credentials() {
  const c = useContent(credentialsContent)
  return (
    <section aria-label={c.ariaLabel} className="border-y border-line bg-surface py-12 md:py-16">
      <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-8 px-4 md:px-8">
        <Reveal>
          <p className="flex items-center gap-3 font-mono text-[11px] tracking-wider text-muted uppercase">
            <span className="h-px w-8 bg-accent/50" aria-hidden="true" />
            {c.label}
          </p>
        </Reveal>

        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-5 md:gap-x-5">
          {c.items.map((item, i) => {
            return (
              <Reveal
                as="li"
                key={item.key}
                delay={0.06 * i}
                y={16}
                className="group col-span-1 last:col-span-2 md:last:col-span-1"
              >
                {/* Decorative: the title right below says the same thing. */}
                <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-mist group-last:aspect-[16/10] md:group-last:aspect-[4/5]">
                  <img
                    src={photos[item.key].src}
                    alt=""
                    loading="lazy"
                    className={`size-full object-cover transition-transform duration-700 ease-clinical group-hover:scale-105 ${photos[item.key].position}`}
                  />
                </div>
                <p className="mt-4 text-sm leading-snug font-semibold text-ink">{item.title}</p>
                <p className="mt-1.5 font-mono text-[11px] leading-snug tracking-wide text-muted">{item.detail}</p>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

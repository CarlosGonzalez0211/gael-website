import { ArrowUpRight, Clock, EnvelopeSimple, InstagramLogo, MapPin, WhatsappLogo } from '@phosphor-icons/react'
import type { ComponentType, ReactNode } from 'react'
import { BezelCard, Reveal, Section } from '../../components/ui'
import { site, whatsappLink } from '../../content/site'
import { useContent } from '../../i18n/LanguageContext'
import { ContactForm } from './ContactForm'
import { contactContent } from './content'

type ChannelProps = {
  href: string
  label: string
  value: ReactNode
  Icon: ComponentType<{ size?: number; weight?: 'light' | 'regular'; 'aria-hidden'?: boolean }>
  primary?: boolean
  external?: boolean
  openAria?: string
}

function Channel({ href, label, value, Icon, primary, external, openAria }: ChannelProps) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="group block rounded-[2rem] focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      <BezelCard
        tone="dark"
        className="transition-transform duration-500 ease-clinical group-hover:-translate-y-0.5"
        innerClassName="flex items-center gap-4 p-4 md:p-5"
      >
        <span
          className={`grid size-12 shrink-0 place-items-center rounded-2xl ring-1 ${
            primary ? 'bg-accent-bright text-ink ring-accent-bright' : 'bg-white/5 text-accent-bright ring-white/10'
          }`}
        >
          <Icon size={24} weight="light" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-mono text-[11px] uppercase tracking-wider text-muted-light">{label}</span>
          <span className="mt-1 block text-sm font-medium [overflow-wrap:anywhere] text-paper sm:text-base">{value}</span>
        </span>
        <ArrowUpRight
          size={20}
          weight="light"
          aria-hidden
          className="shrink-0 text-muted-light transition-transform duration-500 ease-clinical group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-bright"
        />
        {external && openAria && <span className="sr-only">{openAria}</span>}
      </BezelCard>
    </a>
  )
}

/** Very faint ECG trace across the section, purely decorative. */
function EcgBackdrop() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1600 400"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full text-white/5"
      fill="none"
    >
      <path
        d="M0 210 H260 l18 -14 l18 14 H420 l16 16 l34 -170 l36 250 l22 -96 H640 c26 -40 54 -40 80 0 H1020 l16 16 l34 -170 l36 250 l22 -96 H1240 c26 -40 54 -40 80 0 H1600"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export function Contact() {
  const c = useContent(contactContent)

  return (
    <Section id="contacto" tone="ink" className="overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="bg-clinical-grid-dark absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_50%_30%,black,transparent_75%)]" />
        <Reveal y={0} className="absolute inset-0">
          <EcgBackdrop />
        </Reveal>
      </div>

      <div className="relative">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end md:gap-10">
          <Reveal className="md:col-span-8">
            <h2 className="text-[2.75rem] leading-[0.98] font-light text-paper md:text-7xl">
              {c.titleLead} <em className="font-light text-accent-bright italic">{c.titleEmph}</em>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-4 md:pb-2">
            <p className="max-w-md text-base leading-relaxed text-muted-light md:text-lg">{c.lede}</p>
          </Reveal>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 md:mt-20 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-6">
            <Reveal>
              <p className="mb-5 font-mono text-[11px] uppercase tracking-wider text-muted-light">{c.channels.heading}</p>
              <div className="flex flex-col gap-3">
                <Channel
                  href={whatsappLink(c.channels.whatsapp.message)}
                  label={c.channels.whatsapp.label}
                  value={c.channels.whatsapp.value}
                  Icon={WhatsappLogo}
                  primary
                  external
                  openAria={c.channels.openAria}
                />
                <Channel href={`mailto:${site.email}`} label={c.channels.email.label} value={site.email} Icon={EnvelopeSimple} />
                <Channel
                  href={`https://instagram.com/${site.instagram}`}
                  label={c.channels.instagram.label}
                  value={`@${site.instagram}`}
                  Icon={InstagramLogo}
                  external
                  openAria={c.channels.openAria}
                />
              </div>

              <dl className="mt-8 grid grid-cols-1 gap-5 border-t border-line-dark pt-6 sm:grid-cols-2">
                <div className="flex gap-3">
                  <MapPin size={20} weight="light" aria-hidden className="mt-0.5 shrink-0 text-accent-bright" />
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-light">{c.location.label}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-paper">{c.location.value}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Clock size={20} weight="light" aria-hidden className="mt-0.5 shrink-0 text-accent-bright" />
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-light">{c.hours.label}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-paper">{c.hours.value}</dd>
                  </div>
                </div>
              </dl>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="md:col-span-6">
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </Section>
  )
}

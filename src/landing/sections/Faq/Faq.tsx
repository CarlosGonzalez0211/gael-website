import { Plus } from '@phosphor-icons/react'
import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { Button, NextLink, Reveal, Section, easeClinical } from '../../components/ui'
import { site, whatsappLink } from '../../content/site'
import { useContent } from '../../i18n/LanguageContext'
import { faqContent } from './content'

export function Faq() {
  const c = useContent(faqContent)
  const reduce = useReducedMotion()
  const [openId, setOpenId] = useState<string | null>(c.items[0].id)

  return (
    <Section id="preguntas" tone="paper">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <h2 className="text-[2.5rem] leading-[1.02] font-light md:text-5xl">{c.title}</h2>
              <p className="mt-5 max-w-sm text-base leading-relaxed text-muted">{c.lede}</p>
              <div className="mt-8">
                <Button href={whatsappLink(c.ctaMessage)} external variant="secondary">
                  {c.cta}
                </Button>
              </div>
            </Reveal>
          </div>
        </div>

        <Reveal delay={0.1} className="lg:col-span-8">
          <div className="divide-y divide-line border-y border-line">
            {c.items.map((item) => {
              const open = openId === item.id
              const panelId = `faq-panel-${item.id}`
              const buttonId = `faq-button-${item.id}`
              return (
                <div key={item.id}>
                  <h3 className="text-base font-normal">
                    <button
                      type="button"
                      id={buttonId}
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => setOpenId(open ? null : item.id)}
                      className="group flex min-h-14 w-full items-center justify-between gap-6 py-5 text-left font-sans text-lg leading-snug font-medium tracking-normal text-ink"
                    >
                      <span className="transition-colors duration-500 ease-clinical group-hover:text-accent">{item.q}</span>
                      <span
                        aria-hidden
                        className={`grid size-9 shrink-0 place-items-center rounded-full ring-1 transition-colors duration-500 ease-clinical ${
                          open ? 'bg-ink text-paper ring-ink' : 'bg-surface text-ink ring-line-strong group-hover:ring-ink/30'
                        }`}
                      >
                        <Plus
                          size={16}
                          weight="light"
                          className={`transition-transform duration-500 ease-clinical ${open ? 'rotate-45' : ''}`}
                        />
                      </span>
                    </button>
                  </h3>
                  <motion.div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    initial={false}
                    animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
                    transition={{ duration: reduce ? 0 : 0.6, ease: easeClinical }}
                    className="overflow-hidden"
                    inert={!open}
                  >
                    <div className="flex max-w-[65ch] flex-col gap-3 pr-0 pb-7 text-base leading-relaxed text-muted md:pr-14">
                      {item.a.map((p) => (
                        <p key={p}>{p}</p>
                      ))}
                    </div>
                  </motion.div>
                </div>
              )
            })}
          </div>
          <NextLink href={site.signupUrl} className="mt-8">
            {c.next}
          </NextLink>
        </Reveal>
      </div>
    </Section>
  )
}

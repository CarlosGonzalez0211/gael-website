import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { Button, easeOutSoft, Photo } from '../../components/ui'
import { photos } from '../../content/photos'
import { site } from '../../content/site'
import { useContent } from '../../i18n/LanguageContext'
import { heroContent } from './content'

export function Hero() {
  const c = useContent(heroContent)
  const p = useContent(photos)
  const reduce = useReducedMotion() ?? false
  const sectionRef = useRef<HTMLElement>(null)
  const heroInView = useInView(sectionRef)
  /** Infinite loops pause under reduced motion and whenever the hero is off-screen. */
  const still = reduce || !heroInView

  // Parallax: while the hero scrolls away the photo lags behind and the copy lifts and fades.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '22%'])
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -90])
  // A function (not a range) keeps this on the JS path: the native scroll-timeline version starts faded.
  const copyOpacity = useTransform(scrollYProgress, (v) => (reduce ? 1 : Math.max(0, 1 - v / 0.75)))

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0.3 : 0.9, delay: reduce ? 0 : delay, ease: easeOutSoft },
  })

  const lines = [c.title.line1, c.title.line2].map((line) => line.split(' '))

  return (
    <section
      ref={sectionRef}
      id="inicio"
      data-section="inicio"
      className="relative flex min-h-[100dvh] flex-col overflow-hidden bg-ink pt-28 pb-8 md:pt-32"
    >
      {/* Background: scroll parallax > intro zoom > slow drift, one transform per layer. */}
      <motion.div style={{ y: photoY }} className="absolute inset-y-0 right-0 w-full lg:w-[74%]">
        <motion.div
          className="h-full"
          initial={{ scale: reduce ? 1 : 1.25, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: reduce ? 0.3 : 2.2, ease: easeOutSoft }}
        >
          <motion.div
            className="h-full"
            animate={still ? { scale: 1, x: '0%' } : { scale: [1, 1.08, 1], x: ['0%', '-1.5%', '0%'] }}
            transition={still ? { duration: 0.4 } : { duration: 18, ease: 'easeInOut', repeat: Infinity }}
          >
            <Photo priority photo={p.hero} className="h-full object-[50%_22%]" />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Scrims keep the copy readable over the bright sky. */}
      <div aria-hidden="true" className="absolute inset-0 bg-ink/65 lg:bg-transparent" />
      <div aria-hidden="true" className="absolute inset-0 hidden bg-gradient-to-r from-ink from-25% via-ink/80 via-50% to-transparent to-80% lg:block" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/30" />

      {/* Breathing sun glow */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-[4%] size-[34rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_196_120/0.55),transparent)] mix-blend-screen"
        animate={still ? { opacity: 0.6, scale: 1 } : { opacity: [0.4, 0.85, 0.4], scale: [1, 1.18, 1] }}
        transition={still ? { duration: 0.4 } : { duration: 7, ease: 'easeInOut', repeat: Infinity }}
      />

      <motion.div
        style={{ y: copyY, opacity: copyOpacity }}
        className="relative mx-auto flex w-full max-w-[1240px] flex-1 flex-col justify-center px-4 md:px-8"
      >
        <div className="max-w-4xl">
          <h1 className="text-[2.75rem] leading-[1] font-light text-paper [text-shadow:0_2px_30px_rgb(11_26_23/0.55)] md:text-7xl xl:text-[5.5rem]">
            {lines.map((words, i) => (
              <span key={i} className={`block ${i === 1 ? 'text-accent-bright italic' : ''}`}>
                {words.map((word, j) => (
                  <span key={`${word}-${j}`}>
                    <span className="-mb-[0.14em] inline-block overflow-hidden pr-[0.1em] pb-[0.14em] align-bottom">
                      <motion.span
                        className="inline-block"
                        initial={{ y: reduce ? 0 : '110%', rotate: reduce ? 0 : 6, opacity: reduce ? 0 : 1 }}
                        animate={{ y: 0, rotate: 0, opacity: 1 }}
                        transition={{
                          duration: reduce ? 0.3 : 1,
                          delay: reduce ? 0 : 0.3 + (i * lines[0].length + j) * 0.11,
                          ease: easeOutSoft,
                        }}
                      >
                        {word}
                      </motion.span>
                    </span>{' '}
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <motion.span
            aria-hidden="true"
            className="mt-6 block h-0.5 w-40 origin-left bg-accent-bright"
            initial={{ scaleX: reduce ? 1 : 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.2, delay: reduce ? 0 : 1.1, ease: easeOutSoft }}
          />

          <motion.p {...rise(1)} className="mt-6 max-w-xl text-base leading-relaxed text-paper/90 md:text-lg">
            {c.lede}
          </motion.p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <motion.div {...rise(1.15)}>
              <Button href={site.signupUrl} variant="onDark">
                {c.ctaPrimary}
              </Button>
            </motion.div>
            <motion.div {...rise(1.27)}>
              <Button href="#planes" variant="ghostDark">
                {c.ctaSecondary}
              </Button>
            </motion.div>
          </div>
        </div>

        {/* Scroll cue */}
        <motion.div {...rise(1.6)} className="mt-10 hidden items-center gap-3 md:flex [@media(max-height:760px)]:md:hidden" aria-hidden="true">
          <span className="relative h-10 w-px overflow-hidden bg-white/25">
            {still ? (
              <span className="absolute inset-x-0 top-0 h-1/2 bg-accent-bright" />
            ) : (
              <motion.span
                className="absolute inset-x-0 top-0 h-1/2 bg-accent-bright"
                initial={{ y: '-100%' }}
                animate={{ y: '200%' }}
                transition={{ duration: 1.8, ease: easeOutSoft, repeat: Infinity, repeatDelay: 0.3 }}
              />
            )}
          </span>
          <span className="font-mono text-[11px] tracking-wider text-paper/80 uppercase">{c.scrollCue}</span>
        </motion.div>
      </motion.div>
    </section>
  )
}

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Button, easeOutSoft } from '../../components/ui'
import { site } from '../../content/site'
import { useContent } from '../../i18n/LanguageContext'
import { heroContent } from '../Hero/content'

/** Booking bar for phones. Hidden while the hero, contact form or footer is on screen. */
export function MobileCta() {
  const c = useContent(heroContent)
  const reduce = useReducedMotion() ?? false
  const [show, setShow] = useState(false)

  useEffect(() => {
    const targets = document.querySelectorAll('#inicio, #contacto, footer')
    const visible = new Set<Element>()
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target)
        else visible.delete(e.target)
      }
      setShow(visible.size === 0)
    })
    targets.forEach((t) => io.observe(t))
    return () => io.disconnect()
  }, [])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : 24 }}
          transition={{ duration: 0.4, ease: easeOutSoft }}
          className="fixed inset-x-0 bottom-0 z-30 flex justify-center bg-surface/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lift ring-1 ring-line backdrop-blur-md md:hidden"
        >
          <Button href={site.signupUrl}>{c.ctaPrimary}</Button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

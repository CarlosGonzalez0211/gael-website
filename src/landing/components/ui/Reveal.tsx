import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { easeOutSoft } from './motion'

type RevealProps = {
  children: ReactNode
  delay?: number
  /** Vertical travel in px. */
  y?: number
  className?: string
  as?: 'div' | 'li' | 'span'
}

/** Fade-up on first entry into the viewport. Collapses to a plain fade under reduced motion. */
export function Reveal({ children, delay = 0, y = 24, className, as = 'div' }: RevealProps) {
  const reduce = useReducedMotion()
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: reduce ? 0.3 : 0.9, delay, ease: easeOutSoft }}
    >
      {children}
    </Tag>
  )
}

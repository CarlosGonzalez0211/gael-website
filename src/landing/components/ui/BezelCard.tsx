import type { ReactNode } from 'react'

type BezelCardProps = {
  children: ReactNode
  tone?: 'light' | 'dark' | 'accent'
  className?: string
  innerClassName?: string
}

/**
 * "Double-bezel" card: a translucent outer shell wrapping an inner core with a
 * concentric, slightly smaller radius and an inset highlight. Use for every major card.
 */
export function BezelCard({ children, tone = 'light', className = '', innerClassName = '' }: BezelCardProps) {
  const shell = {
    light: 'bg-mist/70 ring-line',
    dark: 'bg-white/[0.04] ring-white/10',
    accent: 'bg-accent-soft ring-accent/15',
  }[tone]
  const core = {
    light: 'bg-surface shadow-[var(--shadow-inset-hi),var(--shadow-soft)]',
    dark: 'bg-ink-soft shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]',
    accent: 'bg-surface shadow-[var(--shadow-inset-hi),var(--shadow-soft)]',
  }[tone]
  return (
    <div className={`rounded-[2rem] p-1.5 ring-1 ${shell} ${className}`}>
      <div className={`h-full rounded-[calc(2rem-0.375rem)] ${core} ${innerClassName}`}>{children}</div>
    </div>
  )
}

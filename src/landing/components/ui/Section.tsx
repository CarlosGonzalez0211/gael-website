import type { ReactNode } from 'react'
import { Reveal } from './Reveal'

type SectionProps = {
  id: string
  children: ReactNode
  tone?: 'paper' | 'surface' | 'ink'
  className?: string
  containerClassName?: string
}

/** Page section wrapper: background tone, generous vertical rhythm, centred 1240px container. */
export function Section({ id, children, tone = 'paper', className = '', containerClassName = '' }: SectionProps) {
  const toneClass = {
    paper: 'bg-paper text-ink',
    surface: 'bg-surface text-ink',
    ink: 'bg-ink text-paper',
  }[tone]
  return (
    <section id={id} data-section={id} className={`relative py-24 md:py-36 ${toneClass} ${className}`}>
      <div className={`mx-auto w-full max-w-[1240px] px-4 md:px-8 ${containerClassName}`}>{children}</div>
    </section>
  )
}

type SectionHeaderProps = {
  title: ReactNode
  lede?: ReactNode
  tone?: 'light' | 'dark'
  align?: 'left' | 'split'
  className?: string
}

/**
 * Standard section heading. `split` puts the title left and the lede right on desktop
 * (preferred — avoids the centred-everything template look).
 */
export function SectionHeader({ title, lede, tone = 'light', align = 'split', className = '' }: SectionHeaderProps) {
  const ledeColor = tone === 'dark' ? 'text-muted-light' : 'text-muted'
  return (
    <div
      className={`mb-14 md:mb-20 ${align === 'split' ? 'grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end md:gap-10' : 'max-w-3xl'} ${className}`}
    >
      <Reveal className={align === 'split' ? 'md:col-span-7' : ''}>
        <h2 className="text-[2.5rem] leading-[1.02] font-light md:text-6xl">{title}</h2>
      </Reveal>
      {lede && (
        <Reveal delay={0.1} className={align === 'split' ? 'md:col-span-5 md:pb-2' : 'mt-6'}>
          <p className={`max-w-md text-base leading-relaxed md:text-lg ${ledeColor}`}>{lede}</p>
        </Reveal>
      )}
    </div>
  )
}

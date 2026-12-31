import { ArrowDown } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

type NextLinkProps = {
  /** Anchor target, e.g. "#metodo". */
  href: string
  children: ReactNode
  /** `dark` for links that sit on ink sections. */
  tone?: 'light' | 'dark'
  className?: string
}

/** Underlined "next step" handoff link that closes a section and leads into the next one. */
export function NextLink({ href, children, tone = 'light', className = '' }: NextLinkProps) {
  const toneClass =
    tone === 'dark'
      ? 'border-white/20 text-muted-light hover:border-accent-bright hover:text-accent-bright'
      : 'border-ink/20 text-ink hover:border-accent hover:text-accent'
  return (
    <a
      href={href}
      className={`group inline-flex min-h-11 items-center gap-2 border-b pb-1 text-sm font-semibold transition-colors duration-500 ease-clinical ${toneClass} ${className}`}
    >
      {children}
      <ArrowDown
        size={16}
        weight="regular"
        aria-hidden
        className="transition-transform duration-500 ease-clinical group-hover:translate-y-0.5"
      />
    </a>
  )
}

import { ArrowUpRight } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

type ButtonProps = {
  href: string
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'onDark' | 'ghostDark'
  /** Replace the trailing arrow icon. Pass null to hide the icon wrapper. */
  icon?: ReactNode | null
  external?: boolean
  className?: string
  onClick?: () => void
}

const variants = {
  primary: {
    shell: 'bg-ink text-paper hover:bg-accent',
    icon: 'bg-white/10 text-paper',
  },
  secondary: {
    shell: 'bg-surface text-ink ring-1 ring-line-strong hover:ring-ink/30',
    icon: 'bg-ink text-paper',
  },
  onDark: {
    shell: 'bg-accent-bright text-ink hover:bg-white',
    icon: 'bg-ink/10 text-ink',
  },
  ghostDark: {
    shell: 'bg-white/10 text-paper ring-1 ring-white/35 hover:bg-white/20',
    icon: 'bg-white/15 text-paper',
  },
} as const

/** Pill CTA with the "button-in-button" trailing icon. Always a link — this is a one-page marketing site. */
export function Button({ href, children, variant = 'primary', icon, external, className = '', onClick }: ButtonProps) {
  const v = variants[variant]
  const showIcon = icon !== null
  return (
    <a
      href={href}
      onClick={onClick}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`group inline-flex items-center gap-3 rounded-full py-1.5 text-sm font-semibold transition-[background-color,box-shadow,transform] duration-500 ease-clinical active:scale-[0.98] ${showIcon ? 'pr-1.5 pl-6' : 'px-6 py-3'} ${v.shell} ${className}`}
    >
      <span className={showIcon ? 'py-1.5' : ''}>{children}</span>
      {showIcon && (
        <span
          className={`grid size-9 place-items-center rounded-full transition-transform duration-500 ease-clinical group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${v.icon}`}
        >
          {icon ?? <ArrowUpRight size={16} weight="regular" />}
        </span>
      )}
    </a>
  )
}

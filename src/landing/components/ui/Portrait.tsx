import { useState, type ReactNode } from 'react'
import { site } from '../../content/site'

type PortraitProps = {
  alt: string
  className?: string
  /** Image URL. Defaults to `site.portrait`; pass `site.portraitAlt` for the in-session photo. */
  src?: string
  /** Shown instead of the monogram while the photo is missing. */
  fallback?: ReactNode
}

/** Gael's photo, with a tasteful monogram fallback until a real image is dropped into /public/images. */
export function Portrait({ alt, className = '', src = site.portrait, fallback }: PortraitProps) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    if (fallback !== undefined) return <>{fallback}</>
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative grid place-items-center overflow-hidden bg-[radial-gradient(120%_90%_at_30%_10%,var(--color-accent-soft),var(--color-mist)_60%)] ${className}`}
      >
        <div className="bg-clinical-grid absolute inset-0 opacity-60" />
        <span className="relative font-display text-7xl font-light tracking-tight text-accent/70">GB</span>
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  )
}

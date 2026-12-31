import type { PhotoData } from '../../content/photos'

type PhotoProps = {
  photo: PhotoData
  className?: string
  /** Above the fold: load right away instead of lazily. */
  priority?: boolean
}

export function Photo({ photo, className = '', priority = false }: PhotoProps) {
  return (
    <img
      {...photo}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      className={`block w-full object-cover ${className}`}
    />
  )
}

/** Shared easing curves — keep motion consistent across sections. */
export const easeClinical = [0.32, 0.72, 0, 1] as const
export const easeOutSoft = [0.16, 1, 0.3, 1] as const

export const revealTransition = { duration: 0.9, ease: easeOutSoft }

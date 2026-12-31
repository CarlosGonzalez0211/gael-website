import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { easeClinical } from '../../components/ui'
import type { PillarsContent } from './content'

/* ------------------------------------------------------------------ */
/* Shared frame: a quiet "instrument readout" panel for each visual.    */
/* ------------------------------------------------------------------ */

type VisualFrameProps = {
  caption: string
  tag: string
  children: ReactNode
  className?: string
}

export function VisualFrame({ caption, tag, children, className = '' }: VisualFrameProps) {
  return (
    <div className={`flex flex-col rounded-2xl bg-paper p-4 ring-1 ring-line md:p-5 ${className}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span className="font-mono text-[11px] tracking-wider text-muted uppercase">{caption}</span>
        <span className="font-mono text-[10px] tracking-wider text-accent uppercase">
          {tag}
        </span>
      </div>
      {children}
    </div>
  )
}

const viewport = { once: true, margin: '0px 0px -15% 0px' } as const

/* ------------------------------------------------------------------ */
/* A. Progressive-overload chart: stepped line over 12 weeks.          */
/* ------------------------------------------------------------------ */

const CHART_W = 360
const CHART_H = 250
const PAD_X = 16
const BASE_Y = 224
/** Load level (y) of each 2-week block. Illustrative only. */
const LEVELS = [190, 164, 138, 112, 86, 60] as const
const BLOCK_STARTS = [1, 3, 5, 7, 9, 11] as const

const weekX = (week: number) => PAD_X + (week - 1) * ((CHART_W - PAD_X * 2) / 11)

const stepPath = (() => {
  let d = `M${weekX(1)} ${LEVELS[0]}`
  for (let i = 1; i < LEVELS.length; i++) {
    d += ` H${weekX(BLOCK_STARTS[i])} V${LEVELS[i]}`
  }
  return `${d} H${weekX(12)}`
})()

const areaPath = `${stepPath} V${BASE_Y} H${weekX(1)} Z`

const WEEK_LABEL_POSITIONS = [1, 4, 8, 12] as const

export function ProgressionChart({
  copy,
  tag,
}: {
  copy: PillarsContent['visuals']['training']
  tag: string
}) {
  const reduce = useReducedMotion()
  return (
    <VisualFrame caption={copy.caption} tag={tag} className="flex-1">
      <div className="relative flex flex-1 items-center">
        <svg
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          role="img"
          aria-label={copy.aria}
          className="h-auto max-h-[360px] w-full overflow-visible"
        >
          {/* faint grid */}
          {[BASE_Y, 172, 120, 68, 16].map((y) => (
            <line key={y} x1={PAD_X} x2={CHART_W - PAD_X} y1={y} y2={y} className="stroke-line-strong" strokeWidth={1} />
          ))}
          {/* soft area under the line */}
          <motion.path
            d={areaPath}
            className="fill-accent-soft"
            initial={{ opacity: reduce ? 1 : 0 }}
            whileInView={{ opacity: 0.7 }}
            viewport={viewport}
            transition={{ duration: 0.9, delay: reduce ? 0 : 1.1, ease: easeClinical }}
          />
          {/* the stepped line draws itself */}
          <motion.path
            d={stepPath}
            fill="none"
            className="stroke-accent"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: reduce ? 1 : 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={viewport}
            transition={{ duration: reduce ? 0 : 1.8, ease: easeClinical }}
          />
          {/* a node at the start of every block */}
          {BLOCK_STARTS.map((week, i) => (
            <motion.circle
              key={week}
              cx={weekX(week)}
              cy={LEVELS[i]}
              r={4}
              className="fill-surface stroke-accent"
              strokeWidth={2}
              initial={{ opacity: reduce ? 1 : 0 }}
              whileInView={{ opacity: 1 }}
              viewport={viewport}
              transition={{ duration: 0.4, delay: reduce ? 0 : 0.2 + i * 0.28, ease: easeClinical }}
            />
          ))}
        </svg>
        <span
          aria-hidden
          className="absolute top-0 left-0 font-mono text-[10px] tracking-wider text-muted uppercase"
        >
          {copy.yLabel} ↑
        </span>
      </div>
      <div aria-hidden className="relative mt-2 h-4">
        {WEEK_LABEL_POSITIONS.map((week, i) => (
          <span
            key={week}
            className="absolute -translate-x-1/2 font-mono text-[10px] tracking-wider whitespace-nowrap text-muted uppercase"
            style={{ left: `${(weekX(week) / CHART_W) * 100}%` }}
          >
            {copy.weeks[i]}
          </span>
        ))}
      </div>
    </VisualFrame>
  )
}

/* ------------------------------------------------------------------ */
/* B. Macro ring: protein / carbs / fats.                              */
/* ------------------------------------------------------------------ */

const RING = { c: 60, r: 44, stroke: 11, gap: 4 } as const

/** Illustrative split. Sums to 100. */
const MACROS = [
  { key: 'protein', pct: 30, stroke: 'stroke-accent', dot: 'bg-accent' },
  { key: 'carbs', pct: 45, stroke: 'stroke-accent-bright', dot: 'bg-accent-bright' },
  { key: 'fats', pct: 25, stroke: 'stroke-ink/25', dot: 'bg-ink/25' },
] as const

const polar = (deg: number) => {
  const rad = (deg * Math.PI) / 180
  return `${(RING.c + RING.r * Math.cos(rad)).toFixed(2)} ${(RING.c + RING.r * Math.sin(rad)).toFixed(2)}`
}

const macroArcs = (() => {
  let acc = 0
  return MACROS.map((m) => {
    const sweep = m.pct * 3.6
    const start = -90 + acc * 3.6 + RING.gap / 2
    const end = start + sweep - RING.gap
    acc += m.pct
    return `M${polar(start)} A${RING.r} ${RING.r} 0 ${end - start > 180 ? 1 : 0} 1 ${polar(end)}`
  })
})()

export function MacroRing({
  copy,
  tag,
}: {
  copy: PillarsContent['visuals']['nutrition']
  tag: string
}) {
  const reduce = useReducedMotion()
  return (
    <VisualFrame caption={copy.caption} tag={tag}>
      <div className="flex items-center gap-5">
        <svg
          viewBox="0 0 120 120"
          role="img"
          aria-label={copy.aria}
          className="size-24 shrink-0 md:size-28"
        >
          <circle cx={RING.c} cy={RING.c} r={RING.r} fill="none" className="stroke-line" strokeWidth={RING.stroke} />
          {MACROS.map((m, i) => (
            <motion.path
              key={m.key}
              d={macroArcs[i]}
              fill="none"
              className={m.stroke}
              strokeWidth={RING.stroke}
              initial={{ pathLength: reduce ? 1 : 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={viewport}
              transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : i * 0.3, ease: easeClinical }}
            />
          ))}
        </svg>
        <ul className="min-w-0 flex-1 space-y-2">
          {MACROS.map((m) => (
            <li key={m.key} className="flex items-center gap-2.5 text-sm text-ink/80">
              <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${m.dot}`} />
              <span className="min-w-0 flex-1 truncate">{copy[m.key]}</span>
              <span className="font-mono text-xs text-muted tabular">{m.pct}%</span>
            </li>
          ))}
        </ul>
      </div>
    </VisualFrame>
  )
}

/* ------------------------------------------------------------------ */
/* C. Range-of-motion gauge: 0 to 140 degrees, needle eases to a value. */
/* ------------------------------------------------------------------ */

const GAUGE = { cx: 100, cy: 98, r: 76, needle: 62, max: 140, value: 112 } as const
const TARGET = GAUGE.value / GAUGE.max
const TICKS = [0, 20, 40, 60, 80, 100, 120, 140] as const

const gaugePoint = (fraction: number, radius: number) => ({
  x: GAUGE.cx - radius * Math.cos(fraction * Math.PI),
  y: GAUGE.cy - radius * Math.sin(fraction * Math.PI),
})

const arcStart = gaugePoint(0, GAUGE.r)
const arcEnd = gaugePoint(1, GAUGE.r)
const gaugeArc = `M${arcStart.x} ${arcStart.y} A${GAUGE.r} ${GAUGE.r} 0 0 1 ${arcEnd.x} ${arcEnd.y}`

export function RomGauge({
  copy,
  tag,
}: {
  copy: PillarsContent['visuals']['injuries']
  tag: string
}) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })
  const fraction = useMotionValue(reduce ? TARGET : 0)

  useEffect(() => {
    if (reduce) {
      fraction.set(TARGET)
      return
    }
    if (!inView) return
    const controls = animate(fraction, TARGET, { duration: 1.9, delay: 0.15, ease: easeClinical })
    return () => controls.stop()
  }, [inView, reduce, fraction])

  const needleX = useTransform(fraction, (f) => gaugePoint(f, GAUGE.needle).x)
  const needleY = useTransform(fraction, (f) => gaugePoint(f, GAUGE.needle).y)

  return (
    <VisualFrame caption={copy.caption} tag={tag}>
      <div ref={ref} className="flex items-center gap-4">
        <svg
          viewBox="0 0 200 118"
          role="img"
          aria-label={copy.aria}
          className="h-auto w-36 shrink-0 overflow-visible md:w-40"
        >
          <path d={gaugeArc} fill="none" className="stroke-line-strong" strokeWidth={8} strokeLinecap="round" />
          <motion.path
            d={gaugeArc}
            fill="none"
            className="stroke-accent"
            strokeWidth={8}
            strokeLinecap="round"
            style={{ pathLength: fraction }}
          />
          {TICKS.map((deg) => {
            const f = deg / GAUGE.max
            const a = gaugePoint(f, GAUGE.r - 14)
            const b = gaugePoint(f, GAUGE.r - 20)
            return <line key={deg} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="stroke-muted/50" strokeWidth={1.5} />
          })}
          <motion.line
            x1={GAUGE.cx}
            y1={GAUGE.cy}
            x2={needleX}
            y2={needleY}
            className="stroke-ink"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <circle cx={GAUGE.cx} cy={GAUGE.cy} r={5.5} className="fill-ink" />
          <circle cx={GAUGE.cx} cy={GAUGE.cy} r={2} className="fill-surface" />
        </svg>
        <div className="min-w-0">
          <p className="font-display text-4xl leading-none font-light text-ink tabular md:text-5xl">
            {GAUGE.value}
            <span className="text-accent">°</span>
          </p>
          <p className="mt-2 font-mono text-[11px] tracking-wider text-muted uppercase">{copy.measure}</p>
          <p className="mt-1 font-mono text-[10px] tracking-wider text-muted">0° – {GAUGE.max}°</p>
        </div>
      </div>
    </VisualFrame>
  )
}

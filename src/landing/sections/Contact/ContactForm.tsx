import { ArrowUpRight, CaretDown, WarningCircle } from '@phosphor-icons/react'
import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { BezelCard } from '../../components/ui'
import { whatsappLink } from '../../content/site'
import { useContent } from '../../i18n/LanguageContext'
import { contactContent } from './content'

const fieldClass =
  'w-full rounded-xl bg-white/5 px-4 py-3 text-base text-paper ring-1 ring-white/10 transition-shadow duration-500 ease-clinical placeholder:text-muted-light/80 focus:ring-2 focus:ring-accent-bright focus-visible:outline-none'
const invalidClass = 'ring-signal focus:ring-signal'

type FieldProps = {
  id: string
  label: string
  hint?: string
  error?: string
  children: ReactNode
}

function Field({ id, label, hint, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between gap-3 text-sm font-medium text-paper">
        <span>{label}</span>
        {hint && <span className="font-mono text-[11px] uppercase tracking-wider text-muted-light">{hint}</span>}
      </label>
      {children}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  )
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <div id={id} aria-live="polite">
      {message && (
        <p className="mt-2 flex items-center gap-2 text-sm text-signal-soft">
          <WarningCircle size={16} weight="regular" aria-hidden className="shrink-0 text-signal" />
          {message}
        </p>
      )}
    </div>
  )
}

type SegmentedProps = {
  name: string
  legend: string
  value: string
  onChange: (value: string) => void
  options: readonly { value: string; label: string }[]
}

/** Segmented radio group: native radios (keyboard + a11y for free) styled as a pill control. */
function Segmented({ name, legend, value, onChange, options }: SegmentedProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-paper">{legend}</legend>
      <div
        className="grid gap-1 rounded-2xl bg-white/5 p-1 ring-1 ring-white/10"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((o) => (
          <label key={o.value} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="peer sr-only"
            />
            <span className="flex min-h-11 items-center justify-center rounded-xl px-2 text-center text-[13px] leading-tight font-medium text-muted-light transition-colors duration-500 ease-clinical peer-checked:bg-accent-bright peer-checked:text-ink peer-focus-visible:ring-2 peer-focus-visible:ring-accent-bright hover:text-paper peer-checked:hover:text-ink">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function ContactForm() {
  const c = useContent(contactContent)
  const f = c.form
  const uid = useId()
  const nameId = `${uid}-name`
  const goalId = `${uid}-goal`
  const planId = `${uid}-plan`
  const msgId = `${uid}-msg`

  const nameRef = useRef<HTMLInputElement>(null)
  const goalRef = useRef<HTMLSelectElement>(null)

  const [name, setName] = useState('')
  const [goal, setGoal] = useState('')
  const [injury, setInjury] = useState('')
  const [modality, setModality] = useState('')
  const [plan, setPlan] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<{ name: boolean; goal: boolean }>({ name: false, goal: false })

  const planOptions = [...f.plan.options, f.plan.unknown]
  const labelOf = (opts: readonly { value: string; label: string }[], v: string) =>
    opts.find((o) => o.value === v)?.label

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const next = { name: name.trim() === '', goal: goal === '' }
    setErrors(next)
    if (next.name) return nameRef.current?.focus()
    if (next.goal) return goalRef.current?.focus()

    const lines = [c.compose.greeting(name.trim()), '']
    lines.push(`${c.compose.goal}: ${labelOf(f.goal.options, goal)}`)
    if (injury) lines.push(`${c.compose.injury}: ${labelOf(f.injury.options, injury)}`)
    if (modality) lines.push(`${c.compose.modality}: ${labelOf(f.modality.options, modality)}`)
    if (plan) lines.push(`${c.compose.plan}: ${labelOf(planOptions, plan)}`)
    if (message.trim()) lines.push(`${c.compose.message}: ${message.trim()}`)
    lines.push('', c.compose.closing)

    const url = whatsappLink(lines.join('\n'))
    // In-app browsers often block pop-ups; on touch devices wa.me hands off to the app anyway.
    if (window.matchMedia('(pointer: coarse)').matches) window.location.assign(url)
    else window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <BezelCard tone="dark" innerClassName="p-6 md:p-9">
      <h3 className="text-2xl leading-tight font-light text-paper md:text-3xl">{f.heading}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-light">{f.intro}</p>

      <form onSubmit={onSubmit} noValidate className="mt-8 flex flex-col gap-6 [color-scheme:dark]">
        <Field id={nameId} label={f.name.label} hint={f.required} error={errors.name ? f.name.error : undefined}>
          <input
            ref={nameRef}
            id={nameId}
            type="text"
            autoComplete="name"
            required
            aria-required="true"
            aria-invalid={errors.name}
            aria-describedby={`${nameId}-error`}
            value={name}
            placeholder={f.name.placeholder}
            onChange={(e) => {
              setName(e.target.value)
              if (errors.name) setErrors((v) => ({ ...v, name: false }))
            }}
            className={`${fieldClass} ${errors.name ? invalidClass : ''}`}
          />
        </Field>

        <Field id={goalId} label={f.goal.label} hint={f.required} error={errors.goal ? f.goal.error : undefined}>
          <div className="relative">
            <select
              ref={goalRef}
              id={goalId}
              required
              aria-required="true"
              aria-invalid={errors.goal}
              aria-describedby={`${goalId}-error`}
              value={goal}
              onChange={(e) => {
                setGoal(e.target.value)
                if (errors.goal) setErrors((v) => ({ ...v, goal: false }))
              }}
              className={`${fieldClass} appearance-none pr-11 ${goal === '' ? 'text-muted-light/80' : ''} ${errors.goal ? invalidClass : ''}`}
            >
              <option value="">{f.goal.placeholder}</option>
              {f.goal.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <CaretDown
              size={16}
              weight="regular"
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted-light"
            />
          </div>
        </Field>

        <Segmented name={`${uid}-injury`} legend={f.injury.label} value={injury} onChange={setInjury} options={f.injury.options} />
        <Segmented
          name={`${uid}-modality`}
          legend={f.modality.label}
          value={modality}
          onChange={setModality}
          options={f.modality.options}
        />

        <Field id={planId} label={f.plan.label}>
          <div className="relative">
            <select
              id={planId}
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              className={`${fieldClass} appearance-none pr-11 ${plan === '' ? 'text-muted-light/80' : ''}`}
            >
              <option value="">{f.plan.placeholder}</option>
              {planOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <CaretDown
              size={16}
              weight="regular"
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted-light"
            />
          </div>
        </Field>

        <Field id={msgId} label={f.message.label} hint={f.message.optional}>
          <textarea
            id={msgId}
            rows={3}
            value={message}
            placeholder={f.message.placeholder}
            onChange={(e) => setMessage(e.target.value)}
            className={`${fieldClass} resize-y`}
          />
        </Field>

        <div className="pt-1">
          <button
            type="submit"
            className="group inline-flex w-full items-center justify-between gap-3 rounded-full bg-accent-bright py-1.5 pr-1.5 pl-6 text-sm font-semibold text-ink transition-[background-color,box-shadow,transform] duration-500 ease-clinical hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 active:scale-[0.98] sm:w-auto sm:justify-start"
          >
            <span className="py-1.5 text-left">{f.submit}</span>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink/10 text-ink transition-transform duration-500 ease-clinical group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <ArrowUpRight size={16} weight="regular" aria-hidden />
            </span>
          </button>
          <p className="mt-4 text-sm leading-relaxed text-muted-light">{f.note}</p>
        </div>
      </form>
    </BezelCard>
  )
}

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PREVIEW_FORMS, previewQuestions, validPreviewAnswer, type PreviewForm, type PreviewPlan, type PreviewQuestion } from '../../data/formPreview'
import type { Answers } from '../../types'
import './form-preview.css'

const icons: Record<PreviewForm, string> = {
  registro: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8v-2a7 7 0 0 1 14 0v2',
  inicial: 'M8 4h8v3H8zM6 6H4v15h16V6h-2M8 11h8M8 15h8M8 18h5',
  sesion: 'M3 9v6m3-9v12m3-9h6m3-3v12m3-9v6',
  seguimiento: 'M4 19V5m0 14h16M8 15l4-5 3 3 5-7',
  perfil: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8v-2a7 7 0 0 1 14 0v2',
  calendario: 'M4 7h16v13H4zM8 4v6m8-6v6M4 11h16',
  ajuste: 'M4 7h16M4 17h16M8 4v6m8 4v6',
  objetivos: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
}
function Icon({ name }: { name: PreviewForm }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]} /></svg>
}
function Arrow({ back = false }: { back?: boolean }) {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={back ? 'M12 5l-5 5 5 5' : 'M8 5l5 5-5 5'} /></svg>
}

const sectionBoundaries: Record<PreviewForm, Record<string, string>> = {
  registro: { nombre: 'Datos de acceso', consentimiento: 'Consentimiento' },
  inicial: {
    nombre: 'Datos personales', objetivo: 'Objetivos', dias: 'Disponibilidad y equipo',
    entrenado: 'Experiencia y preferencias', consentimientoSalud: 'Salud y restricciones',
    actividad: 'Estilo de vida', estrategiaNutricional: 'Alimentación y hábitos',
  },
  sesion: { fecha: 'Datos de la sesión', 'serie-0-peso': 'Series y repeticiones', completada: 'Cierre de sesión' },
  seguimiento: { sensacion: 'Entrenamiento y progreso', molestia: 'Molestias', cambioDisponibilidad: 'Cambios en tus necesidades', recuperacion: 'Recuperación y notas' },
  perfil: { cambios: 'Información a actualizar', objetivo: 'Objetivos', diasSemana: 'Disponibilidad', lugar: 'Lugar y equipo', preferencias: 'Preferencias', salud: 'Salud' },
  calendario: { actividad: 'Datos de la actividad', repite: 'Repetición' },
  ajuste: { tipo: 'Solicitud de ajuste', motivo: 'Motivo de la solicitud' },
  objetivos: { objetivo: 'Objetivo y etapa', inicio: 'Fechas y seguimiento' },
}

function formSections(form: PreviewForm, questions: PreviewQuestion[]) {
  const sections: { title: string; fields: PreviewQuestion[] }[] = []
  for (const question of questions) {
    const title = sectionBoundaries[form][question.id] ?? sections[sections.length - 1]?.title ?? PREVIEW_FORMS.find(f => f.id === form)!.title
    if (sections[sections.length - 1]?.title !== title) sections.push({ title, fields: [] })
    sections[sections.length - 1].fields.push(question)
  }
  return sections
}

const exclusiveValues = new Set(['ninguno', 'Ninguno', 'No', 'No lo sé', 'No obtuve resultados'])
function QuestionInput({ question, value, onChange }: { question: PreviewQuestion; value: any; onChange: (value: any) => void }) {
  const [search, setSearch] = useState('')
  const isChoice = question.kind === 'single' || question.kind === 'multi'
  if (isChoice) {
    const multi = question.kind === 'multi'
    const selected: string[] = Array.isArray(value) ? value : []
    const all = question.choices ?? []
    const filtered = all.filter(o => o.label.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es')))
    const groups = [...new Set(filtered.map(o => o.group ?? ''))]
    const exclusive = (v: string) => exclusiveValues.has(v) || !!question.exclusive?.includes(v)
    return <div className="fp-input-area">
      {all.length > 12 && <label className="fp-search">Buscar opciones
        <input type="search" value={search} placeholder="Escribe para filtrar" onChange={e => setSearch(e.target.value)} />
      </label>}
      <fieldset className="fp-options" aria-label={question.label}>
        {groups.map(group => <div className="fp-option-group" key={group || 'opciones'}>
          {group && <div className="fp-group-title">{group}</div>}
          <div className="fp-choice-grid">{filtered.filter(o => (o.group ?? '') === group).map(o => {
            const active = multi ? selected.includes(o.value) : value === o.value
            return <label key={o.value} className={'fp-choice' + (active ? ' selected' : '')}>
              <input type={multi ? 'checkbox' : 'radio'} name={question.id} checked={active} onChange={() => {
                if (!multi) return onChange(o.value)
                if (active) return onChange(selected.filter(v => v !== o.value))
                onChange(exclusive(o.value) ? [o.value] : [...selected.filter(v => !exclusive(v)), o.value])
              }} />
              <span className={'fp-mark' + (multi ? ' square' : '')} aria-hidden="true">{active ? '✓' : ''}</span>
              <span>{o.label}</span>
            </label>
          })}</div>
        </div>)}
        {!filtered.length && <p className="fp-empty">No hay opciones que coincidan con la búsqueda.</p>}
      </fieldset>
      {multi && <p className="fp-input-hint">Puedes seleccionar varias opciones.</p>}
    </div>
  }
  if (question.kind === 'textarea') return <textarea className="fp-textarea" aria-label={question.label} value={value ?? ''} placeholder={question.placeholder ?? 'Escribe aquí tu respuesta'} onChange={e => onChange(e.target.value)} />
  return <input className="fp-text-input" aria-label={question.label} type={question.kind} min={question.min} max={question.max}
    step={question.kind === 'number' ? 'any' : undefined} autoComplete="off" value={value ?? ''}
    placeholder={question.placeholder ?? (question.kind === 'number' ? 'Escribe una cantidad' : 'Escribe tu respuesta')}
    onChange={e => onChange(e.target.value)} />
}

export function FormPreview() {
  const [active, setActive] = useState<PreviewForm>('inicial')
  const [plan, setPlan] = useState<PreviewPlan>('plus')
  const [answers, setAnswers] = useState<Partial<Record<PreviewForm, Answers>>>({})
  const [finished, setFinished] = useState<Partial<Record<PreviewForm, boolean>>>({})
  const [step, setStep] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const data = answers[active] ?? {}
  const questions = useMemo(() => previewQuestions(active, data, plan), [active, data, plan])
  const info = PREVIEW_FORMS.find(f => f.id === active)!
  const groups = formSections(active, questions)
  const currentStep = Math.min(step, groups.length - 1)
  const current = groups[currentStep]
  const invalid = questions.filter(q => !validPreviewAnswer(q, data[q.id]))
  const denied = data.consentimiento === 'no' || data.consentimientoSalud === 'no'

  const selectForm = (id: PreviewForm) => {
    if (id === 'calendario' || id === 'objetivos') setPlan('premium')
    setActive(id)
    setStep(0)
    setSubmitted(false)
    setResetOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const update = (id: string, value: any) => {
    let next: Answers = { ...data, [id]: value }
    // Remove answers to questions that no longer apply.
    for (let pass = 0; pass < 4; pass++) {
      const visible = new Set(previewQuestions(active, next, plan).map(q => q.id))
      next = Object.fromEntries(Object.entries(next).filter(([key]) => visible.has(key)))
    }
    setAnswers(prev => ({ ...prev, [active]: next }))
    setFinished(prev => ({ ...prev, [active]: false }))
  }
  const changePlan = (value: PreviewPlan) => {
    if (value === 'plus' && (active === 'calendario' || active === 'objetivos')) setActive('inicial')
    setPlan(value)
    setStep(0)
    setSubmitted(false)
    setResetOpen(false)
    setFinished(prev => ({ ...prev, seguimiento: false }))
    setAnswers(prev => {
      const current = { ...(prev.seguimiento ?? {}) }
      const visible = new Set(previewQuestions('seguimiento', current, value).map(q => q.id))
      return { ...prev, seguimiento: Object.fromEntries(Object.entries(current).filter(([id]) => visible.has(id))) }
    })
  }
  const reset = () => {
    setAnswers(prev => ({ ...prev, [active]: {} }))
    setFinished(prev => ({ ...prev, [active]: false }))
    setSubmitted(false)
    setStep(0)
    setResetOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const goToStep = (index: number) => {
    setStep(index)
    setSubmitted(false)
    setResetOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const submit = () => {
    setSubmitted(true)
    const first = current.fields.find(q => invalid.some(item => item.id === q.id) || (['consentimiento', 'consentimientoSalud'].includes(q.id) && data[q.id] === 'no'))
    if (first) {
      document.getElementById('fp-field-' + first.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    if (currentStep < groups.length - 1) { goToStep(currentStep + 1); return }
    if (invalid.length || denied) {
      const index = groups.findIndex(group => group.fields.some(q => invalid.some(item => item.id === q.id) || (['consentimiento', 'consentimientoSalud'].includes(q.id) && data[q.id] === 'no')))
      goToStep(Math.max(index, 0))
      setSubmitted(true)
      return
    }
    setFinished(prev => ({ ...prev, [active]: true }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return <div className="form-preview">
    <header className="fp-header">
      <div className="fp-header-inner">
        <Link className="fp-brand" to="/"><span className="fp-brand-mark">G</span><span>Gael Training</span></Link>
        <span className="fp-header-divider" /><span className="fp-header-label">Vista de formularios</span>
        <Link className="fp-home-link" to="/">Ir al sitio <span aria-hidden="true">↗</span></Link>
      </div>
    </header>
    <div className="fp-shell">
      <aside className="fp-sidebar">
        <div className="fp-sidebar-heading"><span className="fp-kicker">Explorar</span><h2>Formularios</h2><p>Elige un formulario y explora sus pantallas.</p></div>
        {(['Inicio', 'Seguimiento', 'Herramientas'] as const).map(group => <div className="fp-nav-group" key={group}>
          <div className="fp-nav-label">{group}</div>
          <nav aria-label={group}>{PREVIEW_FORMS.filter(f => f.group === group).map(f => <button type="button" key={f.id}
            className={'fp-nav-item' + (active === f.id ? ' active' : '')} aria-current={active === f.id ? 'page' : undefined} onClick={() => selectForm(f.id)}>
            <span className="fp-nav-icon"><Icon name={f.id} /></span><span>{f.title}</span>{finished[f.id] && <span className="fp-done" aria-label="Completado">✓</span>}
          </button>)}</nav>
        </div>)}
      </aside>
      <main className="fp-main">
        <label className="fp-mobile-nav">Formulario
          <select value={active} onChange={e => selectForm(e.target.value as PreviewForm)}>
            {(['Inicio', 'Seguimiento', 'Herramientas'] as const).map(group => <optgroup key={group} label={group}>
              {PREVIEW_FORMS.filter(f => f.group === group).map(f => <option key={f.id} value={f.id}>{f.title}</option>)}
            </optgroup>)}
          </select>
        </label>
        <div className="fp-intro">
          <div className="fp-eyebrow"><span className="fp-live-dot" /> Vista previa interactiva</div>
          <h1>{info.title}</h1><p>{info.description}</p>
          <div className="fp-intro-meta"><span className="fp-tag">{info.tag}</span><span>Datos de prueba, solo en esta vista</span></div>
        </div>
        {active !== 'registro' && <div className="fp-plan-switch" aria-label="Seleccionar plan">
          <span>Plan de entrenamiento</span>{(['plus', 'premium'] as const).map(p => <button key={p} type="button" aria-pressed={plan === p} className={plan === p ? 'active' : ''} onClick={() => changePlan(p)}>{p === 'plus' ? 'Plus' : 'Premium'}</button>)}
        </div>}
        <form className="fp-full-form" onSubmit={e => { e.preventDefault(); submit() }} noValidate>
          <div className="fp-card fp-card-progress">
            <div className="fp-progress-label"><span>Pantallas del formulario</span><span>{currentStep + 1} de {groups.length}</span></div>
            <div className="fp-progress-track" role="progressbar" aria-label="Pantalla actual" aria-valuenow={currentStep + 1} aria-valuemin={0} aria-valuemax={groups.length}>
              <i style={{ width: Math.round((currentStep + 1) / groups.length * 100) + '%' }} />
            </div>
            <nav className="fp-section-nav" aria-label="Muestras de pantallas">{groups.map((group, index) =>
              <button key={group.title} type="button" aria-current={index === currentStep ? 'step' : undefined} onClick={() => goToStep(index)}>
                <span>{String(index + 1).padStart(2, '0')}</span> {group.title}
              </button>)}</nav>
          </div>
          <section className="fp-card fp-form-section" key={current.title}>
            <div className="fp-section-heading"><span className="fp-section-number">{String(currentStep + 1).padStart(2, '0')}</span><h2>{current.title}</h2></div>
            {current.fields.map(q => {
              const hasError = submitted && invalid.some(item => item.id === q.id)
              return <div className={'fp-field' + (hasError ? ' fp-field-invalid' : '')} id={'fp-field-' + q.id} key={active + '-' + q.id}>
                <div className="fp-field-heading"><h3>{q.label}</h3>{q.optional && <span className="fp-optional">Opcional</span>}</div>
                {q.help && <p className="fp-help">{q.help}</p>}
                <QuestionInput question={q} value={data[q.id]} onChange={value => update(q.id, value)} />
                {hasError && <p className="fp-error" role="alert">{q.exactSelections ? 'Selecciona ' + q.exactSelections + ' opciones.' : 'Completa esta respuesta.'}</p>}
              </div>
            })}
          </section>
          <div className="fp-card fp-form-footer">
            {submitted && denied && <p className="fp-error" role="alert">Sin autorización no se puede completar este formulario. Puedes revisar tu respuesta de consentimiento.</p>}
            {finished[active] && <p className="fp-success" role="status">Formulario completado en la vista previa. No se enviaron datos.</p>}
            <div className="fp-actions">
              <button className="fp-secondary" type="button" disabled={currentStep === 0} onClick={() => goToStep(currentStep - 1)}><Arrow back /> Anterior</button>
              <button className="fp-primary" type="submit">{currentStep === groups.length - 1 ? 'Finalizar vista previa' : 'Siguiente sección'} <Arrow /></button>
            </div>
          </div>
        </form>
        <div className="fp-bottom"><span>La vista previa no envía respuestas al servidor.</span>
          {resetOpen ? <span className="fp-reset-confirm">¿Reiniciar este formulario? <button onClick={reset}>Sí, reiniciar</button><button onClick={() => setResetOpen(false)}>Cancelar</button></span>
            : <button className="fp-reset" onClick={() => setResetOpen(true)}>Reiniciar formulario</button>}
        </div>
      </main>
    </div>
  </div>
}

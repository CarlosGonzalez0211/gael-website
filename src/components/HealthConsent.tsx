import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../state/store'

/** El consentimiento expreso de datos de salud se pide antes de mostrar el cuestionario. */
export function HealthConsent({ children }: { children: ReactNode }) {
  const { healthConsent, acceptHealthConsent } = useStore()
  const [ok, setOk] = useState(false); const [err, setErr] = useState('')
  if (healthConsent) return <>{children}</>
  return (
    <form className="card stack" style={{ maxWidth: 560 }} onSubmit={async e => { e.preventDefault(); setErr(await acceptHealthConsent()) }}>
      <h2>Antes de empezar</h2>
      <p>El cuestionario pregunta por tu salud, lesiones y medicamentos. Son datos sensibles y los usamos para elaborar tu programa de entrenamiento.</p>
      <label className="row small" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}><input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} /><span>Autorizo el tratamiento de mis datos de salud conforme al <Link to="/privacidad">aviso de privacidad</Link>.</span></label>
      {err && <div className="err">{err}</div>}
      <button className="btn primary" disabled={!ok}>Continuar</button>
    </form>
  )
}

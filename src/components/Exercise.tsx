import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getExercise, DAY_NAMES } from '../engine/generator'
import { MUSCLE_LABEL } from '../data/exercises'
import type { PlannedExercise, PlannedSession, Routine } from '../types'
import { Video } from './ui'

export function ExerciseDetail({ id }: { id: string }) {
  const e = getExercise(id)
  if (!e) return null
  return (
    <div className="stack" style={{ padding: '12px 0 4px' }}>
      <Video label={e.name} />
      <div className="small"><b>Ejecución:</b> {e.how}</div>
      <div className="small"><b>Errores frecuentes:</b> {e.mistakes.join(' · ')}</div>
      <div className="small"><b>Variantes:</b> {e.variants.join(' · ')}</div>
      <div className="small muted">Músculo principal: {MUSCLE_LABEL[e.primary]}{e.secondary.length ? ` · Secundarios: ${e.secondary.join(', ')}` : ''}</div>
    </div>
  )
}

export function ExerciseRow({ pe, open, onToggle, right }: { pe: PlannedExercise; open?: boolean; onToggle?: () => void; right?: React.ReactNode }) {
  const e = getExercise(pe.exerciseId)
  if (!e) return null
  return (
    <div style={{ borderBottom: '1px solid var(--line)' }}>
      <div className="ex-row" style={{ border: 0 }}>
        <div className="stack-s" style={{ gap: 2 }}>
          <button onClick={onToggle} aria-expanded={open} style={{ all: 'unset', cursor: 'pointer', fontWeight: 600, color: 'var(--accent)' }}>{e.name}</button>
          <span className="tiny muted">{MUSCLE_LABEL[e.primary]}{pe.note ? ` · ${pe.note}` : ''}</span>
        </div>
        <div className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
          <span className="pill">{pe.sets} × {pe.reps}</span><span className="pill">RIR {pe.rir}</span><span className="pill">{pe.restSec}s desc.</span>{right}
        </div>
      </div>
      {open && <ExerciseDetail id={pe.exerciseId} />}
    </div>
  )
}

export function SessionCard({ s, link }: { s: PlannedSession; link?: string }) {
  const [openId, setOpenId] = useState<string | null>(null)
  return (
    <div className="card stack-s">
      <div className="row between">
        <div><h3>{s.name}</h3><span className="small muted">{DAY_NAMES[s.day]} · {s.muscles.join(', ')}</span></div>
        {link && <Link to={link} className="btn sm primary">Entrenar</Link>}
      </div>
      <p className="small muted"><b>Calentamiento:</b> {s.warmup}</p>
      <div>{s.exercises.map(pe => <ExerciseRow key={pe.exerciseId} pe={pe} open={openId === pe.exerciseId} onToggle={() => setOpenId(openId === pe.exerciseId ? null : pe.exerciseId)} />)}</div>
      {s.cardio && <p className="small muted"><b>Cardio:</b> {s.cardio}</p>}
    </div>
  )
}

export function WeekStrip({ routine }: { routine: Routine }) {
  const today = (new Date().getDay() + 6) % 7
  return (
    <div className="week" aria-label="Distribución semanal">
      {DAY_NAMES.map((d, i) => {
        const s = routine.sessions.find(x => x.day === i)
        return <div key={d} className={`${s ? 'on' : ''} ${i === today ? 'today' : ''}`}><div>{d.slice(0, 3)}</div><div className="tiny">{s ? s.name : 'Descanso'}</div></div>
      })}
    </div>
  )
}

import { useMemo, useSyncExternalStore } from 'react'
import type { Client } from '../types'

/**
 * Registro diario (comida y agua) por cliente y por día.
 * ⚠️ Vive en localStorage, separado del estado global: al conectar la base de
 * datos solo hay que sustituir `read` y `write`.
 */
export interface Food { id: string; name: string; kcal: number; protein: number; carbs: number; fat: number }
export interface DayLog { waterMl: number; foods: Food[] }
type Daily = Record<string, DayLog>

const EMPTY: DayLog = { waterMl: 0, foods: [] }
const NONE: Daily = {}
const key = (clientId: string) => `gael-daily-${clientId}`
const cache = new Map<string, Daily>()
const listeners = new Set<() => void>()

/** Día en la hora local del usuario (no UTC), para que la tarde no cuente como mañana. */
export const dayKey = (d: Date | string = new Date()) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}

function read(clientId: string): Daily {
  let v = cache.get(clientId)
  if (!v) {
    v = NONE
    try { const raw = localStorage.getItem(key(clientId)); if (raw) v = JSON.parse(raw) as Daily } catch { /* ignore */ }
    cache.set(clientId, v)
  }
  return v
}

function write(clientId: string, fn: (d: DayLog) => DayLog) {
  const all = read(clientId); const today = dayKey()
  const next = { ...all, [today]: fn(all[today] ?? EMPTY) }
  cache.set(clientId, next)
  try { localStorage.setItem(key(clientId), JSON.stringify(next)) } catch { /* ignore */ }
  listeners.forEach(l => l())
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }

export function useDaily(clientId: string) {
  const all = useSyncExternalStore(subscribe, () => read(clientId))
  return useMemo(() => {
    const today = all[dayKey()] ?? EMPTY
    const sum = (k: 'kcal' | 'protein' | 'carbs' | 'fat') => Math.round(today.foods.reduce((a, f) => a + f[k], 0))
    return {
      all, today,
      totals: { kcal: sum('kcal'), protein: sum('protein'), carbs: sum('carbs'), fat: sum('fat') },
      addWater: (ml: number) => write(clientId, d => ({ ...d, waterMl: Math.max(0, d.waterMl + ml) })),
      addFood: (f: Omit<Food, 'id'>) => write(clientId, d => ({ ...d, foods: [...d.foods, { ...f, id: `f_${Date.now()}` }] })),
      removeFood: (id: string) => write(clientId, d => ({ ...d, foods: d.foods.filter(f => f.id !== id) })),
    }
  }, [all, clientId])
}

/** Días seguidos con algo registrado. Si hoy aún no hay nada, la racha de ayer sigue viva. */
export function streak(me: Client, all: Daily) {
  const active = new Set(Object.entries(all).filter(([, d]) => d.foods.length || d.waterMl > 0).map(([k]) => k))
  me.logs.filter(l => l.completed).forEach(l => active.add(dayKey(l.date)))
  const d = new Date()
  if (!active.has(dayKey(d))) d.setDate(d.getDate() - 1)
  let n = 0
  while (active.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1) }
  return n
}

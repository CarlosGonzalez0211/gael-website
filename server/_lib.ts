/** Utilidades de los endpoints: solo corren en el servidor. */
import { createClient } from '@supabase/supabase-js'

declare const process: { env: Record<string, string | undefined> }
export const env = (name: string) => process.env[name]

export function admin() {
  const url = env('SUPABASE_URL') ?? env('VITE_SUPABASE_URL')
  const secret = env('SUPABASE_SECRET_KEY')
  if (!url || !secret) throw new Error('Falta configurar Supabase en el servidor')
  return createClient(url, secret, { auth: { persistSession: false } })
}

export function send(res: any, code: number, body: object) {
  res.statusCode = code
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}

export function ok<T>(r: { data: T; error: any }) { if (r.error) throw r.error; return r.data }

export async function readJson(req: any) {
  let body = req.body
  if (body === undefined) {
    let raw = ''
    for await (const chunk of req) { raw += chunk; if (raw.length > 500_000) throw new Error('Demasiado grande') }
    body = raw
  }
  return typeof body === 'string' ? JSON.parse(body || '{}') : body
}

export async function userId(req: any, db: ReturnType<typeof admin>) {
  const token = String(req.headers.authorization ?? '').replace(/^Bearer /, '')
  return (await db.auth.getUser(token)).data.user?.id
}

/**
 * Correo con Resend. Los textos son genéricos a propósito: nunca llevan datos de salud.
 * Sin RESEND_API_KEY y EMAIL_FROM no envía nada. Un fallo de correo no detiene la operación.
 */
export async function email(to: string[], subject: string, text: string) {
  const key = env('RESEND_API_KEY'), from = env('EMAIL_FROM')
  if (!key || !from || !to.length) return false
  const link = env('APP_URL') ? `\n\n${env('APP_URL')}/login` : ''
  try {
    const results = await Promise.all(to.map(one => fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [one], subject, text: text + link }),
    })))
    results.filter(r => !r.ok).forEach(r => console.error('resend', r.status))
    return results.every(r => r.ok)
  } catch (e: any) { console.error('resend', e?.message); return false }
}

export async function emailOf(db: ReturnType<typeof admin>, column: 'id' | 'role', value: string) {
  return (ok(await db.from('profiles').select('email').eq(column, value)) as { email: string }[]).map(p => p.email)
}

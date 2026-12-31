/**
 * Recibe el cuestionario, corre el semáforo en el servidor y deja un borrador de rutina para el entrenador.
 * Se publica como /api/submit-questionnaire (ver package.json: build:api). Usa la llave secreta.
 */
import { createClient } from '@supabase/supabase-js'
import { evaluateSafety } from '../src/engine/safety'
import { generateRoutine } from '../src/engine/generator'
import { email, emailOf } from './_lib'

declare const process: { env: Record<string, string | undefined> }

export default async function handler(req: any, res: any) {
  const send = (code: number, body: object) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)) }
  if (req.method !== 'POST') return send(405, { error: 'Método no permitido' })
  const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL
  const secret = process.env.SUPABASE_SECRET_KEY
  if (!url || !secret) return send(500, { error: 'Falta configurar el servidor' })
  const db = createClient(url, secret, { auth: { persistSession: false } })

  const token = String(req.headers.authorization ?? '').replace(/^Bearer /, '')
  const { data: auth } = await db.auth.getUser(token)
  const id = auth?.user?.id
  if (!id) return send(401, { error: 'Inicia sesión de nuevo' })

  let body = req.body
  if (body === undefined) {
    let raw = ''
    for await (const chunk of req) { raw += chunk; if (raw.length > 100_000) return send(413, { error: 'Demasiado grande' }) }
    body = raw
  }
  try { if (typeof body === 'string') body = JSON.parse(body) } catch { return send(400, { error: 'Datos no válidos' }) }
  const answers = body?.answers
  if (!answers || typeof answers !== 'object' || JSON.stringify(answers).length > 100_000) return send(400, { error: 'Datos no válidos' })

  try {
    const ok = <T>(r: { data: T; error: any }) => { if (r.error) throw r.error; return r.data }
    const profile = ok(await db.from('profiles').select('account_status').eq('id', id).single()) as any
    const consent = ok(await db.from('consents').select('id').eq('client_id', id).eq('kind', 'health_data').limit(1)) as any[]
    if (profile.account_status !== 'activo' || !consent.length) return send(403, { error: 'Falta el consentimiento o la cuenta está suspendida' })

    const safety = evaluateSafety(answers)
    const submission = ok(await db.from('questionnaire_submissions').insert({ client_id: id, form_version: 'v1', answers }).select('id').single()) as any
    ok(await db.from('safety_assessments').insert({
      client_id: id, submission_id: submission.id, light: safety.semaforo, rules_version: 'provisional-1',
      reasons: { reasons: safety.reasons, restrictedJoints: safety.restrictedJoints, needsInfo: safety.needsInfo },
    }))

    // Datos estructurados: no detienen el envío si alguna respuesta no coincide.
    await db.from('training_profiles').upsert({
      client_id: id, goal: answers.objetivo, days_per_week: Number(answers.dias), session_duration: answers.duracion,
      preferred_time: answers.horario ?? null, location: answers.lugar, updated_at: new Date().toISOString(),
    })

    const subs = ok(await db.from('subscriptions').select('id').eq('client_id', id).in('status', ['active', 'cancelled']).gt('current_period_end', new Date().toISOString())) as any[]
    if (safety.semaforo !== 'rojo' && subs.length) {
      ok(await db.rpc('save_draft', { client: id, r: generateRoutine(answers, safety) }))
    }
    ok(await db.from('audit_log').insert({ actor_id: id, client_id: id, entity: 'questionnaire', action: `Cuestionario enviado · semáforo ${safety.semaforo}` }))
    await email(await emailOf(db as any, 'role', 'admin'), 'Cuestionario nuevo', 'Un cliente envió su cuestionario. Revísalo en tu panel.')
    return send(200, { semaforo: safety.semaforo })
  } catch (e: any) {
    console.error('submit-questionnaire', e?.message)
    return send(500, { error: 'No pudimos guardar tu cuestionario' })
  }
}

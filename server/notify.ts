/** El entrenador avisa por correo a un cliente que tiene algo nuevo en su panel. */
import { admin, email, emailOf, ok, readJson, send, userId } from './_lib'

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Método no permitido' })
  try {
    const db = admin()
    const caller = await userId(req, db)
    if (!caller) return send(res, 401, { error: 'Inicia sesión de nuevo' })
    const me = ok(await db.from('profiles').select('role').eq('id', caller).single()) as { role: string }
    if (me.role !== 'admin') return send(res, 403, { error: 'Solo el entrenador' })
    const { client } = await readJson(req)
    const sent = await email(await emailOf(db, 'id', String(client)), 'Tienes un aviso nuevo', 'Tu entrenador te dejó un aviso. Entra a tu panel para verlo.')
    return send(res, 200, { sent })
  } catch (e: any) {
    console.error('notify', e?.message)
    return send(res, 500, { error: 'No se pudo enviar el correo' })
  }
}

/**
 * Stripe avisa aquí los cambios. No se confía en el cuerpo recibido: solo se toma el id del evento
 * y todo se vuelve a leer de Stripe con la llave secreta, así que un aviso falso no tiene efecto.
 */
import Stripe from 'stripe'
import { admin, email, emailOf, env, ok, readJson, send } from './_lib'

const iso = (seconds?: number) => (seconds ? new Date(seconds * 1000).toISOString() : null)

/** Copia a la base el estado actual de una suscripción (no importa el orden de los avisos). */
async function sync(stripe: Stripe, db: ReturnType<typeof admin>, subscriptionId: string) {
  const s: any = await stripe.subscriptions.retrieve(subscriptionId)
  const { client_id, plan } = s.metadata
  if (!client_id || !plan || s.status.startsWith('incomplete')) return null
  const status = ['active', 'trialing'].includes(s.status) ? 'active' : ['past_due', 'unpaid'].includes(s.status) ? 'past_due' : 'expired'
  if (status !== 'expired') { // solo puede haber una suscripción viva por cliente
    // El plan pagado sustituye al que el entrenador haya activado a mano.
    ok(await db.from('subscriptions').update({ status: 'cancelled', current_period_end: new Date().toISOString() }).eq('client_id', client_id).is('provider', null).in('status', ['active', 'past_due']))
  }
  const row = ok(await db.from('subscriptions').upsert({
    client_id, plan_code: plan, status, provider: 'stripe', provider_subscription_id: s.id,
    current_period_end: iso(s.items.data[0]?.current_period_end ?? s.current_period_end), cancel_at_period_end: s.cancel_at_period_end,
  }, { onConflict: 'provider_subscription_id' }).select('id, client_id').single()) as { id: string; client_id: string }
  return row
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Método no permitido' })
  const key = env('STRIPE_SECRET_KEY')
  if (!key) return send(res, 503, { error: 'Sin configurar' })
  try {
    const stripe = new Stripe(key)
    const { id } = await readJson(req)
    if (typeof id !== 'string' || !id.startsWith('evt_')) return send(res, 400, { error: 'Aviso no válido' })
    const event: any = await stripe.events.retrieve(id)
    const object = event.data.object
    const db = admin()

    if (event.type.startsWith('customer.subscription.')) await sync(stripe, db, object.id)

    if (event.type === 'invoice.paid' || event.type === 'invoice.payment_failed') {
      const invoice: any = await stripe.invoices.retrieve(object.id)
      const ref = invoice.parent?.subscription_details?.subscription ?? invoice.subscription
      const sub = ref && await sync(stripe, db, typeof ref === 'string' ? ref : ref.id)
      if (sub) {
        const paid = invoice.status === 'paid'
        const before = ok(await db.from('payments').select('status').eq('provider_payment_id', invoice.id)) as { status: string }[]
        const status = paid ? 'pagado' : 'fallido'
        ok(await db.from('payments').upsert({
          subscription_id: sub.id, amount_mxn: (paid ? invoice.amount_paid : invoice.amount_due) / 100, status,
          provider_payment_id: invoice.id, receipt_url: invoice.hosted_invoice_url,
        }, { onConflict: 'provider_payment_id' }))
        // Stripe puede repetir un aviso: solo se escribe el correo cuando cambia el estado.
        if (before[0]?.status !== status) {
          await email(await emailOf(db, 'id', sub.client_id), paid ? 'Recibimos tu pago' : 'No pudimos cobrar tu suscripción',
            paid ? 'Tu suscripción está al día. Puedes ver tu historial de pagos en tu panel.' : 'Revisa tu método de pago en tu panel para no perder el acceso.')
        }
      }
    }
    return send(res, 200, { received: true })
  } catch (e: any) {
    console.error('stripe-webhook', e?.message)
    return send(res, 500, { error: 'Error al procesar' })
  }
}

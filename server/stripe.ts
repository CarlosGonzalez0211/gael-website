/**
 * Cobro con Stripe: iniciar suscripción, cambiar de plan y abrir el portal (tarjeta y cancelación).
 * El precio sale de la tabla `plans`, nunca del navegador. El acceso lo activa stripe-webhook.
 */
import Stripe from 'stripe'
import { admin, env, ok, readJson, send, userId } from './_lib'

async function productFor(stripe: Stripe, code: string, name: string) {
  const id = `gael-${code}`
  try { return (await stripe.products.retrieve(id)).id }
  catch (e: any) { if (e?.code !== 'resource_missing') throw e }
  return (await stripe.products.create({ id, name: `Gael Training ${name}` })).id
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Método no permitido' })
  const key = env('STRIPE_SECRET_KEY')
  if (!key) return send(res, 503, { error: 'El cobro en línea todavía no está activo' })
  try {
    const db = admin()
    const id = await userId(req, db)
    if (!id) return send(res, 401, { error: 'Inicia sesión de nuevo' })
    const profile = ok(await db.from('profiles').select('email, role, account_status').eq('id', id).single()) as any
    if (profile.role !== 'cliente' || profile.account_status !== 'activo') return send(res, 403, { error: 'Esta cuenta no puede contratar un plan' })

    const stripe = new Stripe(key)
    const { action, plan } = await readJson(req)
    const home = `${env('APP_URL') ?? req.headers.origin}/app/suscripcion`
    const [current] = ok(await db.from('subscriptions').select('provider_subscription_id').eq('client_id', id).eq('provider', 'stripe').in('status', ['active', 'past_due']).limit(1)) as any[]
    const existing = current && await stripe.subscriptions.retrieve(current.provider_subscription_id)

    if (action === 'portal') {
      if (!existing) return send(res, 400, { error: 'No tienes una suscripción en línea' })
      const session = await stripe.billingPortal.sessions.create({ customer: existing.customer as string, return_url: home })
      return send(res, 200, { url: session.url })
    }

    if (plan !== 'plus' && plan !== 'premium') return send(res, 400, { error: 'Plan no válido' })
    const row = ok(await db.from('plans').select('name, price_mxn').eq('code', plan).single()) as any
    const price_data = { currency: 'mxn', product: await productFor(stripe, plan, row.name), unit_amount: Math.round(Number(row.price_mxn) * 100), recurring: { interval: 'month' as const } }
    const metadata = { client_id: id, plan }

    if (existing) {
      await stripe.subscriptions.update(existing.id, { items: [{ id: existing.items.data[0].id, price_data }], metadata, cancel_at_period_end: false, proration_behavior: 'create_prorations' })
      return send(res, 200, { url: `${home}?pago=ok` })
    }
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription', customer_email: profile.email, client_reference_id: id,
      line_items: [{ price_data, quantity: 1 }], metadata, subscription_data: { metadata },
      success_url: `${home}?pago=ok`, cancel_url: home,
    })
    return send(res, 200, { url: session.url })
  } catch (e: any) {
    console.error('stripe', e?.message)
    return send(res, 500, { error: 'No pudimos abrir el pago. Intenta de nuevo.' })
  }
}

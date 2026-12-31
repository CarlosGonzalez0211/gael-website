// server/stripe.ts
import Stripe from "stripe";

// server/_lib.ts
import { createClient } from "@supabase/supabase-js";
var env = (name) => process.env[name];
function admin() {
  const url = env("SUPABASE_URL") ?? env("VITE_SUPABASE_URL");
  const secret = env("SUPABASE_SECRET_KEY");
  if (!url || !secret) throw new Error("Falta configurar Supabase en el servidor");
  return createClient(url, secret, { auth: { persistSession: false } });
}
function send(res, code, body) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}
function ok(r) {
  if (r.error) throw r.error;
  return r.data;
}
async function readJson(req) {
  let body = req.body;
  if (body === void 0) {
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 5e5) throw new Error("Demasiado grande");
    }
    body = raw;
  }
  return typeof body === "string" ? JSON.parse(body || "{}") : body;
}
async function userId(req, db) {
  const token = String(req.headers.authorization ?? "").replace(/^Bearer /, "");
  return (await db.auth.getUser(token)).data.user?.id;
}

// server/stripe.ts
async function productFor(stripe, code, name) {
  const id = `gael-${code}`;
  try {
    return (await stripe.products.retrieve(id)).id;
  } catch (e) {
    if (e?.code !== "resource_missing") throw e;
  }
  return (await stripe.products.create({ id, name: `Gael Training ${name}` })).id;
}
async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "M\xE9todo no permitido" });
  const key = env("STRIPE_SECRET_KEY");
  if (!key) return send(res, 503, { error: "El cobro en l\xEDnea todav\xEDa no est\xE1 activo" });
  try {
    const db = admin();
    const id = await userId(req, db);
    if (!id) return send(res, 401, { error: "Inicia sesi\xF3n de nuevo" });
    const profile = ok(await db.from("profiles").select("email, role, account_status").eq("id", id).single());
    if (profile.role !== "cliente" || profile.account_status !== "activo") return send(res, 403, { error: "Esta cuenta no puede contratar un plan" });
    const stripe = new Stripe(key);
    const { action, plan } = await readJson(req);
    const home = `${env("APP_URL") ?? req.headers.origin}/app/suscripcion`;
    const [current] = ok(await db.from("subscriptions").select("provider_subscription_id").eq("client_id", id).eq("provider", "stripe").in("status", ["active", "past_due"]).limit(1));
    const existing = current && await stripe.subscriptions.retrieve(current.provider_subscription_id);
    if (action === "portal") {
      if (!existing) return send(res, 400, { error: "No tienes una suscripci\xF3n en l\xEDnea" });
      const session2 = await stripe.billingPortal.sessions.create({ customer: existing.customer, return_url: home });
      return send(res, 200, { url: session2.url });
    }
    if (plan !== "plus" && plan !== "premium") return send(res, 400, { error: "Plan no v\xE1lido" });
    const row = ok(await db.from("plans").select("name, price_mxn").eq("code", plan).single());
    const price_data = { currency: "mxn", product: await productFor(stripe, plan, row.name), unit_amount: Math.round(Number(row.price_mxn) * 100), recurring: { interval: "month" } };
    const metadata = { client_id: id, plan };
    if (existing) {
      await stripe.subscriptions.update(existing.id, { items: [{ id: existing.items.data[0].id, price_data }], metadata, cancel_at_period_end: false, proration_behavior: "create_prorations" });
      return send(res, 200, { url: `${home}?pago=ok` });
    }
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer_email: profile.email,
      client_reference_id: id,
      line_items: [{ price_data, quantity: 1 }],
      metadata,
      subscription_data: { metadata },
      success_url: `${home}?pago=ok`,
      cancel_url: home
    });
    return send(res, 200, { url: session.url });
  } catch (e) {
    console.error("stripe", e?.message);
    return send(res, 500, { error: "No pudimos abrir el pago. Intenta de nuevo." });
  }
}
export {
  handler as default
};

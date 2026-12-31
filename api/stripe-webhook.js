// server/stripe-webhook.ts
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
async function email(to, subject, text) {
  const key = env("RESEND_API_KEY"), from = env("EMAIL_FROM");
  if (!key || !from || !to.length) return false;
  const link = env("APP_URL") ? `

${env("APP_URL")}/login` : "";
  try {
    const results = await Promise.all(to.map((one) => fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [one], subject, text: text + link })
    })));
    results.filter((r) => !r.ok).forEach((r) => console.error("resend", r.status));
    return results.every((r) => r.ok);
  } catch (e) {
    console.error("resend", e?.message);
    return false;
  }
}
async function emailOf(db, column, value) {
  return ok(await db.from("profiles").select("email").eq(column, value)).map((p) => p.email);
}

// server/stripe-webhook.ts
var iso = (seconds) => seconds ? new Date(seconds * 1e3).toISOString() : null;
async function sync(stripe, db, subscriptionId) {
  const s = await stripe.subscriptions.retrieve(subscriptionId);
  const { client_id, plan } = s.metadata;
  if (!client_id || !plan || s.status.startsWith("incomplete")) return null;
  const status = ["active", "trialing"].includes(s.status) ? "active" : ["past_due", "unpaid"].includes(s.status) ? "past_due" : "expired";
  if (status !== "expired") {
    ok(await db.from("subscriptions").update({ status: "cancelled", current_period_end: (/* @__PURE__ */ new Date()).toISOString() }).eq("client_id", client_id).is("provider", null).in("status", ["active", "past_due"]));
  }
  const row = ok(await db.from("subscriptions").upsert({
    client_id,
    plan_code: plan,
    status,
    provider: "stripe",
    provider_subscription_id: s.id,
    current_period_end: iso(s.items.data[0]?.current_period_end ?? s.current_period_end),
    cancel_at_period_end: s.cancel_at_period_end
  }, { onConflict: "provider_subscription_id" }).select("id, client_id").single());
  return row;
}
async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "M\xE9todo no permitido" });
  const key = env("STRIPE_SECRET_KEY");
  if (!key) return send(res, 503, { error: "Sin configurar" });
  try {
    const stripe = new Stripe(key);
    const { id } = await readJson(req);
    if (typeof id !== "string" || !id.startsWith("evt_")) return send(res, 400, { error: "Aviso no v\xE1lido" });
    const event = await stripe.events.retrieve(id);
    const object = event.data.object;
    const db = admin();
    if (event.type.startsWith("customer.subscription.")) await sync(stripe, db, object.id);
    if (event.type === "invoice.paid" || event.type === "invoice.payment_failed") {
      const invoice = await stripe.invoices.retrieve(object.id);
      const ref = invoice.parent?.subscription_details?.subscription ?? invoice.subscription;
      const sub = ref && await sync(stripe, db, typeof ref === "string" ? ref : ref.id);
      if (sub) {
        const paid = invoice.status === "paid";
        const before = ok(await db.from("payments").select("status").eq("provider_payment_id", invoice.id));
        const status = paid ? "pagado" : "fallido";
        ok(await db.from("payments").upsert({
          subscription_id: sub.id,
          amount_mxn: (paid ? invoice.amount_paid : invoice.amount_due) / 100,
          status,
          provider_payment_id: invoice.id,
          receipt_url: invoice.hosted_invoice_url
        }, { onConflict: "provider_payment_id" }));
        if (before[0]?.status !== status) {
          await email(
            await emailOf(db, "id", sub.client_id),
            paid ? "Recibimos tu pago" : "No pudimos cobrar tu suscripci\xF3n",
            paid ? "Tu suscripci\xF3n est\xE1 al d\xEDa. Puedes ver tu historial de pagos en tu panel." : "Revisa tu m\xE9todo de pago en tu panel para no perder el acceso."
          );
        }
      }
    }
    return send(res, 200, { received: true });
  } catch (e) {
    console.error("stripe-webhook", e?.message);
    return send(res, 500, { error: "Error al procesar" });
  }
}
export {
  handler as default
};

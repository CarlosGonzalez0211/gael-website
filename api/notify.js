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

// server/notify.ts
async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "M\xE9todo no permitido" });
  try {
    const db = admin();
    const caller = await userId(req, db);
    if (!caller) return send(res, 401, { error: "Inicia sesi\xF3n de nuevo" });
    const me = ok(await db.from("profiles").select("role").eq("id", caller).single());
    if (me.role !== "admin") return send(res, 403, { error: "Solo el entrenador" });
    const { client } = await readJson(req);
    const sent = await email(await emailOf(db, "id", String(client)), "Tienes un aviso nuevo", "Tu entrenador te dej\xF3 un aviso. Entra a tu panel para verlo.");
    return send(res, 200, { sent });
  } catch (e) {
    console.error("notify", e?.message);
    return send(res, 500, { error: "No se pudo enviar el correo" });
  }
}
export {
  handler as default
};

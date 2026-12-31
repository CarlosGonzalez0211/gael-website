# Base de datos (Supabase)

- `schema.sql`: estructura aplicada al proyecto de Supabase el 30 de diciembre de 2026. Ya está aplicada; no volver a correrla. Los cambios siguientes van en archivos nuevos.
- `tests/access.sql`: 27 pruebas de reglas de acceso. Terminan en `rollback`, no dejan datos.

## Para conectar el cuestionario

1. El usuario debe tener sesión de Supabase Auth; su perfil se crea solo al registrarse.
2. Consentimiento de salud: ya lo pide la app antes del cuestionario.
3. Respuestas: insertar en `questionnaire_submissions` (`client_id`, `form_version`, `answers`), con el objeto `Answers` tal cual, usando las claves de `src/data/questionnaire.ts`.
4. El semáforo (`safety_assessments`) lo escribe el servidor con la llave secreta, nunca el navegador.

La llave secreta nunca lleva el prefijo `VITE_` ni se usa en código del navegador.

## Cuentas (lote 2)

- `002_accounts.sql` (ya aplicado): consentimiento al registrarse y funciones del entrenador para plan y suspensión.
- Variables del navegador en `.env.local` y en Vercel: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (ver `.env.example`).
- En Supabase, Authentication > URL Configuration: agregar `http://localhost:5273/**` y la dirección del sitio publicado.
- El cuestionario queda detrás del consentimiento de datos de salud (`src/components/HealthConsent.tsx`); no hace falta agregarlo en `Questionnaire.tsx`.

Para convertir una cuenta en entrenador (SQL Editor de Supabase):

```sql
update profiles set role = 'admin' where email = 'correo-del-entrenador';
```

## Lotes 3 a 11

- `003_features.sql` y `004_exercises.sql` (ya aplicados): funciones de rutina, semáforo propio, sugerencias y 32 ejercicios de muestra.
- `server/submit-questionnaire.ts` se empaqueta en `api/submit-questionnaire.js` (`npm run build:api`); ese archivo se sube al repositorio para que Vercel lo publique.
- En Vercel agregar además `SUPABASE_URL` y `SUPABASE_SECRET_KEY` (sin prefijo `VITE_`).
- Falta: recordatorios programados, videos, textos legales y las reglas definitivas de entrenamiento y seguridad.

## Pagos (Stripe) y correo (Resend)

Variables de servidor en `.env.local` y en Vercel: `STRIPE_SECRET_KEY` (empezar con `sk_test_`), `RESEND_API_KEY`, `EMAIL_FROM` (de un dominio verificado en Resend) y `APP_URL`. Ver `.env.example`.

- `005_billing.sql` (ya aplicado): impide cambiar a mano el plan de quien paga por Stripe.
- Stripe > Developers > Webhooks: `https://TU-SITIO/api/stripe-webhook`, eventos `customer.subscription.created`, `.updated`, `.deleted`, `invoice.paid`, `invoice.payment_failed`. En local: `stripe listen --forward-to localhost:5273/api/stripe-webhook`.
- Stripe > Settings > Billing > Customer portal: guardar la configuración una vez (permite cambiar tarjeta y cancelar).
- Correos de Supabase (confirmación y contraseña) por Resend: Supabase > Authentication > SMTP Settings, host `smtp.resend.com`, puerto 465, usuario `resend`, contraseña = API key.

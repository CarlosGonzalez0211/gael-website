# Base de datos (Supabase)

- `schema.sql`: estructura aplicada al proyecto de Supabase el 30 de diciembre de 2026. Ya está aplicada; no volver a correrla. Los cambios siguientes van en archivos nuevos.
- `tests/access.sql`: 26 pruebas de reglas de acceso. Terminan en `rollback`, no dejan datos.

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
- Falta: cobros en línea, recordatorios por correo, videos, textos legales y las reglas definitivas de entrenamiento y seguridad.

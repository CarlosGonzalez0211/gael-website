# HANDOFF — Plataforma web de asesoría física (Gael Training)

> Documento para iniciar sesiones nuevas con el contexto correcto. Léelo completo antes de tocar código.
> Última actualización: 2026-11-29. Idioma del producto y de la comunicación con el cliente: **español (México)**.

## 1. Qué es el proyecto
Plataforma web de entrenamiento personalizado. Un cliente se registra, llena un cuestionario, un **motor de seguridad (semáforo)** lo clasifica, una **IA propone una rutina** y el **entrenador (Gael, administrador) la revisa y aprueba** antes de que el cliente la vea. Después el cliente entrena, registra su avance y recibe ajustes.

**Principio rector: la IA propone, el entrenador decide.** Ninguna rutina llega al cliente sin aprobación. Un semáforo rojo detiene la generación automática.

Planes (precios en MXN): **Free $0**, **Plus $219/mes** (evaluación cada 4 semanas), **Premium $259/mes** (evaluación cada 2 semanas).

## 2. Estado actual (fase 1: frontend prototipo)
Hecho:
- SRS v0.1 (`docs/SRS.md`) y flowchart (`docs/flowchart.html`, publicado también como Artifact).
- Frontend React completo con **datos de demostración en `localStorage`**. No hay base de datos, backend, autenticación real, IA real ni pagos reales.
- Desplegado en Vercel por el usuario (importó el repo desde GitHub; `main` es la rama de producción).
- Responsivo (verificado a 390 px en sitio público y ambos paneles).

**Pendiente (orden sugerido):** ver sección 9.

## 3. Repositorio y ramas
- Repo: `CarlosGonzalez0211/gael-website`.
- `main` = producción (Vercel despliega desde aquí). `claude/intelligent-fermat-dafoq4` = rama de trabajo de la sesión original.
- No abrir PR ni empujar a `main` sin que el usuario lo pida explícitamente.
- Los commits terminan con las líneas de atribución que indique el entorno.

## 4. Stack y comandos
Vite 5 + React 18 + TypeScript + react-router-dom 6. CSS propio en `src/styles.css` (tokens, claro/oscuro por `prefers-color-scheme`). Sin librerías de UI ni de gráficas (SVG propio).

```bash
npm install
npm run dev      # servidor local
npm run build    # tsc -b && vite build  → dist/
```
`vercel.json` ya define framework Vite, `dist` y la reescritura SPA (`/(.*)` → `/index.html`).

## 5. Mapa del código
| Ruta | Contenido |
|---|---|
| `src/types.ts` | Tipos del dominio (Client, Routine, SafetyResult…). |
| `src/engine/safety.ts` | Semáforo verde/naranja/rojo y textos al cliente. **Reglas provisionales.** |
| `src/engine/generator.ts` | Perfil, puntuación de sistemas, plantillas de sesión, selección de ejercicios, sustitución por lesión, parámetros. |
| `src/state/store.tsx` | Estado global + `localStorage` (clave `gael-state-v2`). **Cada acción es el punto a sustituir por una llamada a API.** |
| `src/data/questionnaire.ts` | Cuestionario dirigido por datos (6 secciones, `showIf`). |
| `src/data/exercises.ts` | Biblioteca de muestra (~34 ejercicios con equipo, nivel y articulaciones). |
| `src/data/content.ts` | Planes, FAQ, tips, lista de 35 suplementos y 50 lesiones. |
| `src/data/seed.ts` | Clientes demo (verde, naranja, rojo, nuevo, premium con deporte, vencido, suspendido). |
| `src/pages/public/Public.tsx` | Sitio público, login y registro. |
| `src/pages/onboarding/Questionnaire.tsx` | Wizard del cuestionario y pantalla de resultado. |
| `src/pages/client/Client.tsx` | Panel del cliente (`/app/*`). |
| `src/pages/admin/Admin.tsx` | Panel del entrenador (`/admin/*`), incluye editor de rutinas. |
| `src/components/` | `ui.tsx` (badges, gráficas, PlanGate), `Layouts.tsx`, `Exercise.tsx`. |

**Rutas:** público (`/`, `/planes`, `/como-funciona`, `/rutina-muestra`, `/sobre-nosotros`, `/faq`, `/consejos`, `/login`, `/registro`, `/privacidad`, `/terminos`); cliente `/app/...` (inicio, cuestionario, resultado, entrenamiento, entrenamiento/:idx, progreso, seguimiento, biblioteca, suplementos, lesiones, tips, suscripcion, perfil, soporte); admin `/admin/...` (inicio, clientes, clientes/:id, cuestionarios, rutinas, rutinas/:id, biblioteca, seguimiento, pagos, soporte, contenido).

**Demo:** `/login` ofrece botones para entrar como entrenador o como cada cliente de ejemplo. La contraseña no se valida.

## 6. Decisiones del entrenador (no revertir)
Dadas en comentarios sobre el flowchart y en los documentos originales:
1. **El split es el método de entrenamiento principal en la mayoría de los casos.** El ranking suma `SPLIT_BONUS = 6` a los splits. Full Body solo gana cuando días, nivel o recuperación lo justifican.
2. **El nivel de experiencia determina la INTENSIDAD (RPE/RIR), no el número de series.** Principiante RPE 7–8, intermedio 8–9, avanzado 8–10. El **volumen** depende de objetivo, tiempo por sesión, recuperación (sueño, estrés, trabajo, pasos), otros deportes y lesiones. Base provisional `BASE_SETS = 13` series/músculo/semana: **el entrenador debe definir los rangos reales**.
3. El cuestionario pide el **peso que maneja cada equipo** (mancuernas, barra, discos, kettlebells, bandas) y la progresión no debe exceder la carga disponible.
4. **No se hace "condición = color".** La regla es la cadena condición → estado → control → síntomas → tratamiento → restricciones → objetivo/intensidad → decisión. Las reglas definitivas se construyen con ACSM + PAR-Q+/ePARmed-X+ + guías clínicas + literatura reciente. **No inventar reglas clínicas.**
5. Si el semáforo es rojo el entrenador puede: A) autorizar, B) pedir información, C) crear programa restringido, D) pausar el servicio.
6. Atención al cliente **dentro de la plataforma** (tickets), no por WhatsApp.
7. Notas privadas del entrenador nunca visibles al cliente; historial de todo lo registrado y enviado.
8. Cada ejercicio debe poder abrir un video demostrativo (el documento menciona videos generados con IA).

## 7. Contradicciones y huecos abiertos (resolver con el usuario)
- Nombres de plan: el texto usa Free/Plus/Premium; un mockup y el panel admin decían Básico/Pro/Premium. **Se usó Free/Plus/Premium.**
- Mockup marca "Mi suscripción" y "Mi progreso" como segunda etapa; en el prototipo ya existen.
- ¿El cuestionario va antes o después del pago? Hoy: después del registro/pago simulado. Falta política de reembolso/pausa si sale rojo.
- Videos de ejercicios: sin herramienta, costo ni validación definidos (hoy hay marcador de posición).
- Alcance de nutrición no definido (el cuestionario recoge mucha información, no hay entregable).
- Legal: aviso de privacidad y términos sin redactar (datos de salud = sensibles, LFPDPPP).
- Nombre y logotipo de la marca: **"Gael Training" es provisional** (`BRAND` en `src/data/content.ts`). Diplomas, redes sociales y bio del entrenador: por completar.
- Proveedor de IA, costo por rutina y tratamiento de datos: sin elegir. Política de cancelación y datos al cancelar: sin definir.
- La lista completa de 17 hallazgos está en `docs/SRS.md` sección 12.

## 8. Límites conocidos del prototipo
- Motor de rutinas **local y determinista** (simula la IA). Entiende instrucciones simples del entrenador ("más/menos volumen", "sin <ejercicio>").
- Puede programar dos días de pierna seguidos en clientes con muchos días y deporte (ej.: Diego Torres en los datos demo). Afinar `assignDays`.
- Contenido educativo casi vacío: solo 3 suplementos (creatina, cafeína, proteína en polvo) con borrador y 50 lesiones solo con nombre y zona, **todo marcado "pendiente de validación"**. No publicar sin revisión del entrenador y referencias.
- Biblioteca de ejercicios de muestra (~34); el admin no puede crear/editar ejercicios aún (botón deshabilitado).
- Detalle de lesión por zona se guarda por zona, pero el semáforo solo usa intensidad, tiempo y diagnóstico.
- Pagos, cambio de contraseña, recuperación de contraseña y notificaciones por correo son simulados o deshabilitados.
- El estado vive en el navegador: cada visitante tiene su propia copia de los datos demo.

## 9. Próximos pasos sugeridos
1. **Base de datos + autenticación** (Supabase es la opción natural: Postgres + Auth + Storage para videos). Sustituir las acciones de `store.tsx` por llamadas a API/RLS. Roles: `cliente` y `admin`. Cifrar datos de salud, bitácora de accesos del admin.
2. **Esquema**: usuarios, perfiles, cuestionarios (JSON versionado), resultados de semáforo (con motivo para auditoría), rutinas versionadas (borrador/aprobada/archivada), logs de sesión, mediciones, evaluaciones, tickets, notas, avisos, pagos, catálogo de ejercicios/suplementos/lesiones.
3. **IA real**: servicio que reciba el perfil en JSON y devuelva rutina estructurada (validar contra esquema; nunca texto libre). El motor local sirve de referencia y de red de seguridad. Sin enviar identificadores directos innecesarios.
4. **Reglas del semáforo** definitivas con el entrenador (ACSM, PAR-Q+).
5. **Pagos** (pasarela con suscripción recurrente en MXN) y estados de suscripción reales (vencido, suspendido).
6. Contenido: biblioteca de ejercicios completa con videos, 35 suplementos, 50 lesiones, tips.
7. Legal: aviso de privacidad, términos, consentimiento explícito de datos de salud.
8. Pruebas con clientes hipotéticos (casos C1–C8 en `docs/SRS.md` sección 11) y notificaciones (in-app + correo).

## 10. Convenciones para trabajar aquí
- Español en toda la interfaz y el contenido. Moneda MXN.
- Mantener el principio: la IA nunca aprueba ni publica por sí sola, y nunca decide casos naranja/rojo.
- No añadir afirmaciones de resultados garantizados ni consejos médicos definitivos.
- Mobile-first: probar a ~390 px; nada debe provocar scroll horizontal de la página (solo tablas dentro de `.table-wrap`).
- Estilo: deportivo, moderno, limpio; azules, blanco y neutros. Usar los tokens de `src/styles.css`.
- Cada cambio de lógica del motor se prueba con los clientes de `src/data/seed.ts`.
- No inventar contenido clínico ni referencias bibliográficas; marcarlo como pendiente.
- Antes de un cambio grande, leer `docs/SRS.md`. Para ver el flujo completo: `docs/flowchart.html`.

## Página de inicio (diciembre 2026)

- `/` es la landing (`index.html` → `src/landing/`), con Tailwind v4. El resto de las rutas es la app (`app.html` → `src/`). Ver `vite.config.ts` y `vercel.json`.
- Pendiente antes de anunciar el sitio: WhatsApp, correo e Instagram reales (`src/landing/content/site.ts`), precios y planes (la landing muestra Base/Online/Integral/Élite; la app, Gratis/Plus/Premium), certificación de Gael, y registro real (hoy las cuentas se simulan).
- Las fotos son de Unsplash; ninguna persona mostrada es Gael ni un cliente.

# SRS v0.1 — Plataforma web de asesoría física personalizada (Gael)

> Borrador inicial derivado de los documentos *Contenido y estructura del Website* y *Motor operativo del Website*.
> Estado: **para validación con el cliente**. Los puntos marcados con ⚠️ son ambigüedades o contradicciones detectadas en los documentos y requieren decisión (ver sección 12).

---

## 1. Introducción

### 1.1 Propósito
Definir los requisitos de una plataforma web de entrenamiento personalizado. Un cliente se registra, llena un cuestionario, la IA propone una rutina y el entrenador (administrador) la revisa y aprueba antes de que llegue al cliente. Después el cliente entrena, registra su avance y recibe ajustes.

### 1.2 Alcance
Incluye:
- Sitio público (marketing, planes, FAQ, contenido educativo gratuito).
- Panel del cliente.
- Panel administrativo (entrenador).
- Motor operativo: cuestionario → cribado de seguridad → perfil → generación de rutina con IA → revisión humana → seguimiento y ajuste.
- Suscripciones y pagos.
- Atención al cliente dentro de la plataforma (sin WhatsApp).

Fuera de alcance (v1): app móvil nativa, prescripción de dieta detallada, diagnóstico médico, chat en tiempo real (a confirmar).

### 1.3 Definiciones
| Término | Significado |
|---|---|
| Cliente | Usuario registrado (Free, Plus o Premium) |
| Administrador / Entrenador | Gael; único que aprueba rutinas |
| Semáforo | Resultado del motor de seguridad: 🟢 verde, 🟠 naranja, 🔴 rojo |
| RIR / RPE | Repeticiones en reserva / esfuerzo percibido |
| TDEE | Gasto energético diario total |
| Sistema de entrenamiento | Estructura semanal: Full Body, Upper/Lower, PPL, etc. |

### 1.4 Principio rector
**La IA propone; el entrenador decide.** Ninguna rutina llega al cliente sin aprobación del administrador durante la etapa inicial del servicio.

---

## 2. Descripción general

### 2.1 Actores
1. **Visitante** (sin cuenta): navega el sitio público y el contenido gratuito.
2. **Cliente Free**: cuenta gratuita; contenido y rutina de muestra.
3. **Cliente Plus**: $219 MXN/mes.
4. **Cliente Premium**: $259 MXN/mes.
5. **Administrador** (entrenador).
6. **Sistema / IA**: genera rutinas, sugiere actualizaciones, ejecuta el motor de seguridad.

### 2.2 Planes (fuente: tabla del documento)
| Característica | Free ($0) | Plus ($219) | Premium ($259) |
|---|---|---|---|
| Contenido educativo, FAQ, rutina demostrativa, tips | ✔ | ✔ | ✔ |
| Cuestionario inicial + rutina personalizada con IA | — | ✔ | ✔ |
| Revisión del entrenador | — | ✔ | ✔ |
| Biblioteca de ejercicios completa | Muestra | Completa | Completa |
| Registro de entrenamientos | — | ✔ | ✔ |
| Evaluación periódica | — | cada 4 semanas | cada 2 semanas |
| Estadísticas de progreso | — | Básicas | Avanzadas |
| Objetivos por etapas | — | — | ✔ |
| Historial comparativo | — | Básico | Detallado |
| Alternativas de ejercicios | — | ✔ | Ampliadas |
| Planificación complementaria para otros deportes | — | — | ✔ |

### 2.3 Arquitectura lógica (propuesta)
- **Frontend web responsivo** (celular, tableta, escritorio).
- **Backend / API** con autenticación y control de acceso por rol y plan.
- **Base de datos relacional**: usuarios, cuestionarios, perfiles, ejercicios, rutinas (versionadas), registros, pagos, tickets, notas, bitácora.
- **Servicio de IA** (LLM): recibe el perfil en JSON y devuelve propuestas estructuradas.
- **Pasarela de pagos** con suscripción recurrente.
- **Almacenamiento multimedia** para videos/imágenes de ejercicios.
- **Notificaciones** (in-app y correo).

---

## 3. Sitio público

| ID | Requisito |
|---|---|
| PUB-01 | Mostrar nombre, logotipo, menú de navegación, título principal, descripción, recurso visual, botón de registro y acceso para usuarios existentes. |
| PUB-02 | Sección "Cómo funciona" en 4 pasos: Regístrate → Cuéntanos sobre ti → Recibe tu entrenamiento → Entrena y evoluciona. |
| PUB-03 | Sección de planes con nombre, precio, duración, características, frecuencia de seguimiento, beneficios y botón de contratar. |
| PUB-04 | Contenido gratuito: presentación del entrenador y metodología, rutina de muestra (ejercicios, series, repeticiones, video), consejos generales. |
| PUB-05 | "Sobre nosotros": diplomas, con quién se trabaja, redes sociales. |
| PUB-06 | FAQ en acordeón con las 10 preguntas iniciales. |
| PUB-07 | Registro de cuenta gratuita. |
| PUB-08 | Avisos de privacidad, términos y aviso de que el contenido es educativo y no sustituye consulta médica. |

---

## 4. Registro, acceso y cuenta

| ID | Requisito |
|---|---|
| AUTH-01 | Registro con correo y contraseña segura. |
| AUTH-02 | Inicio de sesión, cierre de sesión, recuperación de contraseña. |
| AUTH-03 | Acceso a funciones según rol (cliente/administrador) y plan. |
| AUTH-04 | Aceptación explícita de términos y aviso de privacidad al registrarse. |
| AUTH-05 | Consentimiento explícito para tratar datos de salud (sección 5.5). |

---

## 5. Motor operativo

### 5.1 Cuestionario inicial
Se llena después del registro y antes de generar cualquier programa. Debe poder guardarse y retomarse. Secciones:

1. **Datos personales**: nombre, edad, sexo (Hombre/Mujer/Otro), peso (kg/lb), estatura (m/in), IMC calculado automáticamente (peso / estatura²).
2. **Objetivo principal** (5 opciones): hipertrofia; pérdida de grasa; recomposición; fuerza/rendimiento; salud y movilidad. Más fecha o evento especial opcional.
3. **Disponibilidad y logística**: días por semana (1–7), horario (mañana/tarde/noche/flexible), duración por sesión (5 rangos), lugar (gimnasio comercial / casa sin equipo / casa con equipo). Si es casa con equipo: selección de equipo por categoría (peso libre, bandas, estructuras, poleas/máquinas, cardio, accesorios) y, **por cada equipo elegido, sus pesos disponibles** (mancuernas fijas o ajustables y peso máximo, barra y discos, kettlebells, resistencia de bandas, si puede ajustar carga), espacio disponible y restricciones de espacio.
4. **Historial, experiencia y nivel**: si ha entrenado, tiempo total, frecuencia habitual, tipos de entrenamiento, ejercicios que evita, constancia en los últimos 6 meses, autoevaluación de nivel, programas previos y resultados, qué funcionó y qué no, familiaridad con técnica / fallo / RIR-RPE / progresión / división por grupos.
5. **Salud, lesiones y comorbilidades**:
   - Condiciones médicas por categoría (cardiovascular, metabólica/endocrina, respiratoria, musculoesquelética, neurológica, renal/hepática, otras: TCA, embarazo) y si están controladas por un profesional.
   - Lesión o dolor: zona (con lateralidad), diagnóstico médico, tiempo de evolución, intensidad 0–10, movimientos que lo empeoran y movimientos sin dolor, momento de aparición (durante/después/ambos/variable).
   - **Banderas de seguridad** (obligatorias, no opcionales): dolor en el pecho con esfuerzo, desmayo, falta de aire desproporcionada, palpitaciones, mareos recurrentes, debilidad o pérdida de sensibilidad reciente, pérdida inexplicable de peso, dolor intenso o progresivo sin causa, hinchazón importante sin causa, otro, ninguno.
   - Medicamentos (nombre, dosis, frecuencia, motivo), cirugías, fracturas/luxaciones, hospitalizaciones.
6. **Estilo de vida y nutrición**: actividad diaria, pasos, sueño (horas, calidad 1–5, regularidad), estrés (1–5), impacto de trabajo/escuela, otras actividades físicas (deporte, días, horarios, duración, entrenamiento vs. competencia, prioridad, día que requiere mínima fatiga), objetivo de composición corporal, estrategia nutricional, restricciones alimentarias, hábitos (comidas, cocinar, comida fuera, dificultad de adherencia), hidratación, cafeína, alcohol, tabaco, suplementos actuales, disposición al cambio (1–5) y a seguir el plan (1–5).

| ID | Requisito |
|---|---|
| Q-01 | Preguntas condicionales (ramificación): p. ej. equipo y pesos solo si "casa con equipo"; detalle de lesión solo si responde "sí". |
| Q-02 | Al terminar, el botón "Generar mi plan" empaqueta las respuestas en JSON. |
| Q-03 | Las respuestas de deporte se convierten internamente en **eventos de alta demanda** (p. ej. "sábado 18:00, competencia, prioridad alta"). |
| Q-04 | Variables que **modifican** el entrenamiento: sueño, actividad laboral, pasos, otros deportes, estrés, días disponibles, tiempo por sesión, experiencia, lesiones, objetivo. Variables de **orientación**: hábitos alimentarios, hidratación, alcohol, cafeína, suplementos. |

### 5.2 Motor de seguridad (semáforo)
Se ejecuta **antes** de cualquier generación de rutina.

| Estado | Criterio | Acción |
|---|---|---|
| 🟢 Verde | Sin síntomas de alarma, sin condiciones que requieran precaución, sin lesiones o estables, información suficiente | Generar programa normalmente |
| 🟠 Naranja | Enfermedad crónica controlada, lesión estable, dolor musculoesquelético sin alarma, antecedente quirúrgico, medicación relevante, limitación funcional, embarazo, necesidad de modificar ejercicios/intensidad | Generar solo un programa compatible con las restricciones o pedir más información. El administrador puede revisar manualmente. |
| 🔴 Rojo | Síntomas de alarma, cardiovasculares nuevos o inexplicados, síncope con ejercicio, dolor torácico, disnea importante, déficit neurológico nuevo, condición descontrolada, dolor/lesión severa o progresiva sin evaluar | **No generar programa.** Mostrar aviso rojo y abrir proceso de valoración. |

| ID | Requisito |
|---|---|
| SAF-01 | Mostrar al cliente el mensaje correspondiente (verde/naranja/rojo) con los textos definidos en el documento. |
| SAF-02 | En rojo, el cliente queda en estado "programa pendiente de valoración" y el administrador recibe la notificación "🔴 Cliente requiere revisión". |
| SAF-03 | El administrador puede: **A.** autorizar continuar; **B.** solicitar información adicional (diagnóstico, restricciones del médico/fisioterapeuta); **C.** crear un programa restringido; **D.** determinar que no es apropiado entrenar y pausar el servicio. |
| SAF-04 | Las reglas **no** son del tipo "diabetes = naranja". Evalúan la cadena: condición → estado → control → síntomas → tratamiento → restricciones → objetivo/intensidad → decisión. |
| SAF-05 | Las reglas se construyen con ACSM, PAR-Q+/ePARmed-X+, guías clínicas específicas y literatura reciente (las define el cliente; **no se inventan**). |
| SAF-06 | Cada decisión del semáforo queda registrada con las respuestas que la originaron (auditoría). |

### 5.3 Perfil y clasificación del usuario
A partir del cuestionario se genera un **perfil estructurado** (JSON): nivel (principiante/intermedio/avanzado), objetivo, restricciones, disponibilidad, equipo con cargas, eventos de alta demanda, factores de recuperación, TDEE estimado, semáforo.

### 5.4 Generación de la rutina

```
Cuestionario → Semáforo de seguridad → Perfil → Sistemas candidatos
→ Evaluación y puntuación → Elección del mejor → Construcción de rutina
→ Revisión del entrenador → Cliente
```

**Intensidad según nivel de experiencia** (corrección del cliente: *la experiencia determina la intensidad, no el número de series*)
| Nivel | Intensidad objetivo | Enfoque |
|---|---|---|
| Principiante | RPE 7–8 (RIR 2–3) | Aprender el patrón de movimiento, técnica estable |
| Intermedio | RPE 8–9 (RIR 1–2) | Sobrecarga progresiva, cercano al fallo técnico |
| Avanzado | RPE 8–10 (RIR 0–2) | Técnicas de intensidad, periodización, variantes analíticas |

**Volumen (series semanales por músculo)**: ya no depende del nivel. Se calcula a partir de objetivo, días y tiempo por sesión, recuperación (sueño, estrés, actividad laboral, pasos), carga de otros deportes y lesiones. ⚠️ Los rangos numéricos concretos quedan **por definir por el entrenador**; la versión inicial usa un rango base editable (10–16 series/músculo/semana) modulado por esos factores.

**Jerarquía de decisión**: objetivo → restricciones → disponibilidad → frecuencia necesaria → recuperación → deporte → experiencia → preferencias → equipamiento → sistemas candidatos.

**Sistemas**
- *Estructura principal*: **el split (por grupos musculares) es el método de entrenamiento principal en la mayoría de los casos** (Bro Split, PPL, Torso/Pierna, Upper/Lower, Push/Pull). Full Body se reserva para pocos días, principiantes o necesidad de alta frecuencia. Por esto el motor aplica una bonificación a los splits en la puntuación (ver GEN-11).
- *Modificadores*: Especialización, Deporte, Fuerza, Calistenia, Híbrido (más circuitos/estaciones y concurrente).
- Cada sistema tiene días ideales, cuándo considerarlo, qué lo favorece y qué lo penaliza (tabla del documento).

**Criterios de puntuación (peso)**
| Criterio | Importancia |
|---|---|
| Lesiones/restricciones | Crítica |
| Compatibilidad con objetivo, disponibilidad, equipo, deportes/competencias, tiempo por sesión | Muy alta |
| Frecuencia por músculo, volumen posible, recuperación, experiencia | Alta |
| Preferencias | Media |

| ID | Requisito |
|---|---|
| GEN-01 | La IA genera los sistemas viables, calcula compatibilidad (0–100), los ordena y **explica por qué**. Ej.: Upper/Lower 91, Torso/Pierna 88, Full Body 82, PPL 74. |
| GEN-02 | El administrador ve el ranking y puede elegir otro sistema distinto al sugerido. |
| GEN-03 | La distribución semanal considera eventos de alta demanda (fatiga antes y después), no solo "N días = N sesiones". |
| GEN-04 | Selección automática de ejercicios desde la base de datos según equipo, cargas disponibles, nivel, preferencias y restricciones. |
| GEN-05 | Cada ejercicio incluye series, repeticiones, RIR/RPE, descanso e indicaciones técnicas. |
| GEN-06 | **Sustitución automática** de ejercicios incompatibles con lesiones o restricciones del cuestionario. |
| GEN-07 | La rutina incluye calentamiento y cardio cuando aplique. |
| GEN-08 | Se define un sistema de progresión (carga/repeticiones) y una fecha orientativa de revisión. |
| GEN-09 | La salida de la IA es **estructurada** (JSON validado contra esquema), no texto libre. |
| GEN-11 | Los sistemas tipo split reciben prioridad por defecto en el ranking; Full Body solo supera a un split cuando los días, el nivel o la recuperación lo justifican. La bonificación es configurable por el entrenador. |
| GEN-10 | La rutina se genera como **borrador** y no es visible para el cliente hasta ser aprobada. |

### 5.5 Qué decide la IA y qué revisa el entrenador
| La IA puede | El entrenador siempre decide |
|---|---|
| Calcular IMC, TDEE, perfil | Aprobar o rechazar cada rutina |
| Proponer y puntuar sistemas | Casos naranja y rojo |
| Seleccionar ejercicios y parámetros | Cambiar de sistema |
| Sugerir actualizaciones y explicar por qué | Solicitar nueva rutina |
| Detectar cambios de rendimiento/adherencia | Autorizar/pausar servicio |

### 5.6 Presentación del plan al cliente
Se muestra tras la aprobación, con el mensaje: *"Recibirás un proceso de entrenamiento personalizado basado en tu información, objetivos, capacidades y condiciones individuales."* Debe incluir el resumen semanal, cada sesión, cada ejercicio con video e indicaciones, y las precauciones aplicables.

### 5.7 Nutrición, suplementación, sueño y recuperación
El motor operativo los lista como módulos. En v1 se tratan como **orientación educativa** (ver 8.2 y 8.3). ⚠️ El documento no define si la plataforma entregará un plan nutricional ni cómo (ver 12).

---

## 6. Panel del cliente

| Módulo | Contenido y funciones | Plan | Prioridad (mockup) |
|---|---|---|---|
| **Inicio / Mi panel** | Saludo personalizado, objetivo actual, nombre del plan de entrenamiento, resumen de rutina, próxima sesión, resumen de entrenamientos, indicador de progreso, avisos del entrenador, estado de suscripción, acceso directo a la rutina | Todos | Esencial |
| **Mi entrenamiento** | Distribución semanal, días de descanso, sesiones, ejercicios, series/reps, RIR/RPE, descanso, indicaciones, video/imagen. Clic en un ejercicio abre un **video generado con IA** de cómo hacerlo. Marcar completado, registrar peso y repeticiones por serie, ver sesiones anteriores, ver fecha de actualización de la rutina | Plus, Premium | Esencial |
| **Mi perfil** | Datos personales, objetivos, experiencia, disponibilidad, equipo, preferencias; cambiar contraseña, notificaciones, ver privacidad y términos, cerrar sesión | Todos | Esencial |
| **Atención al cliente** | FAQ, solicitudes de soporte, asistencia técnica, comunicación con el entrenador, dentro de la plataforma | Todos | Esencial |
| **Mi progreso** | Peso corporal, medidas (opcional), entrenamientos completados, evolución de cargas y repeticiones, constancia, cumplimiento de objetivos, gráficas comparativas por periodo | Básico en Plus; avanzado en Premium | Segunda etapa |
| **Mi suscripción** | Plan, precio, fecha de contratación, próxima renovación, estado, historial de pagos, método de pago; cambiar, renovar, cancelar, comprobantes | Todos | Segunda etapa |
| **Seguimiento y evaluaciones** | Cuestionarios periódicos (Plus cada 4 semanas, Premium cada 2): cómo sintió los entrenamientos, si completó sesiones, mejoras, dificultades, molestias o dolor, cambios de disponibilidad u objetivo. Notificaciones para completarlos | Plus, Premium | — |
| **Biblioteca de ejercicios** | Nombre, músculo principal y secundarios, imagen/video, descripción, errores frecuentes, variantes; buscador y filtros por músculo y equipo | Todos (completa en Plus/Premium) | — |
| **Suplementación** | Fichas informativas (sección 8.2) | Todos | — |
| **Tips de rendimiento** | Alertas antes de cada entrenamiento (hidratación, sueño, nutrición pre-entreno, descansos, respiración) y biblioteca completa de tips | Todos | — |
| **Lesiones en entrenamiento** | Guía educativa de las 50 lesiones más comunes (sección 8.3) | Todos | — |

### 6.1 Estados y casos límite del panel
| ID | Situación | Comportamiento |
|---|---|---|
| UX-01 | Día de descanso | Mensaje motivacional; "no hay entrenamiento programado" |
| UX-02 | Sin rutina asignada | Bienvenida y "tu programa está pendiente de asignación" |
| UX-03 | Rutina completada | Permitir consultar el entrenamiento realizado |
| UX-04 | Suscripción vencida | Aviso de estado de cuenta y opciones para renovar |
| UX-05 | Aviso nuevo | Destacar notificaciones no leídas |
| UX-06 | Sin avisos | No mostrar espacio vacío |
| UX-07 | Sin actualización próxima | Mostrar que la rutina sigue vigente |
| UX-08 | Semáforo rojo / pendiente de valoración | Mostrar aviso rojo y estado del proceso |

### 6.2 Registro de entrenamiento simplificado
1. El cliente consulta su rutina.
2. Ve ejercicios, series, repeticiones, cargas y descansos.
3. Durante la sesión registra peso y repeticiones de cada serie (opcional).
4. Al terminar, confirma la sesión.
5. Se guardan los resultados, visibles para el cliente y para el entrenador.

### 6.3 Actualización adaptativa
No hay renovación automática a intervalos fijos. Los ajustes dependen del progreso, rendimiento, objetivos, disponibilidad y necesidades. Las evaluaciones periódicas determinan si se mantiene, modifica o sustituye parte del programa.

---

## 7. Panel administrativo

| Módulo | Funciones |
|---|---|
| **1. Inicio** | Total de clientes, suscripciones activas, cuestionarios por revisar, rutinas pendientes de aprobación, solicitudes de atención, alertas que requieren intervención (incluye 🔴) |
| **2. Gestión de clientes** | Tabla: nombre, correo, plan, estado (activo/vencido/suspendido), rutina (asignada/pendiente/sin asignar), fecha de registro. Filtros: Nuevos, Activos, Pendientes, Vencidos, Suspendidos |
| **Ficha del cliente** | Información personal; física (peso, estatura, medidas, objetivos); cuestionario inicial; plan y vigencia; rutina actual; historial de rutinas y rendimiento; **notas privadas** (nunca visibles al cliente); historial de todo lo que registra o envía el administrador |
| **Acciones sobre el cliente** | Editar información, consultar cuestionarios, revisar rutina, ver historial, cambiar plan, suspender/reactivar cuenta, consultar pagos y vigencia |
| **3. Cuestionarios** | Revisar información física, objetivos, antecedentes; ver semáforo y motivo |
| **4. Gestión de rutinas** | Crear, modificar, asignar, aprobar; ver ranking de sistemas; editar propuesta manualmente o con instrucciones a la IA; fecha orientativa de revisión |
| **5. Biblioteca de ejercicios** | Alta/edición de ejercicios, instrucciones, categorías, videos |
| **6. Seguimiento y progreso** | Resultados y evolución por cliente |
| **7. Suscripciones y pagos** | Planes, cobros, vigencias |
| **8. Atención al cliente** | Bandeja de solicitudes |
| **Contenido** | Administrar fichas de suplementos, tips y lesiones |

### 7.1 Flujo de actualización de rutina
1. La IA identifica posibles necesidades de actualización.
2. El sistema muestra al administrador una sugerencia y **explica por qué**.
3. El administrador decide si solicita una nueva rutina.
4. La IA genera una propuesta, editable manualmente o por instrucciones.
5. El administrador revisa y aprueba la versión final.
6. La nueva rutina sustituye a la anterior, que se conserva en el historial.

### 7.2 Revisiones programadas
- El administrador define una fecha orientativa de revisión por rutina.
- El sistema avisa cuando se aproxima.
- La IA puede sugerir adelantarla si detecta cambios relevantes en rendimiento, adherencia, cuestionarios o comentarios.
- El administrador decide si revisa y si genera nueva rutina.

---

## 8. Contenido educativo

### 8.1 Biblioteca de ejercicios
Ficha: nombre, grupo principal, secundarios, imagen/video, ejecución, errores frecuentes, variantes, equipo requerido. Cada ejercicio debe tener metadatos que el motor pueda filtrar: patrón de movimiento, equipo, nivel, articulaciones involucradas (para sustitución por lesión).

### 8.2 Suplementación deportiva
Ficha con 10 campos: nombre, qué es, cómo funciona, beneficios, para quién puede ser útil, forma de consumo, ventajas y desventajas, efectos adversos, contraindicaciones y precauciones, evidencia científica (referencias y nivel).

Catálogo requerido (35 fichas): proteínas y masa muscular (5), fuerza y rendimiento (6), aminoácidos y recuperación (4), vitaminas (4), minerales y electrolitos (5), salud general (5), entrenamiento y control de peso (7).

Reglas (sección 9): no se recomiendan suplementos automáticamente por contratar un plan.

### 8.3 Lesiones en entrenamiento
Listado de las **50 lesiones más comunes**. Cada una: mecanismo de lesión, manejo conservador inicial, aclaración de que **no es tratamiento definitivo ni sustituye prescripción médica**, y que son manifestaciones naturales del entrenamiento.

### 8.4 Tips de rendimiento
Alerta previa a cada entrenamiento sobre hidratación, sueño, nutrición pre-entreno, descansos y control de la respiración, más una biblioteca completa consultable.

---

## 9. Seguridad, privacidad y cumplimiento

| ID | Requisito |
|---|---|
| SEC-01 | El contenido es educativo; no sustituye consulta médica o nutricional. |
| SEC-02 | No se prometen resultados garantizados. |
| SEC-03 | Se consideran contraindicaciones, enfermedades y medicamentos antes de cualquier sugerencia. |
| SEC-04 | Se prioriza la alimentación sobre los suplementos; se prefieren productos con certificación y pruebas independientes. |
| SEC-05 | Las fichas se actualizan conforme aparezca nueva evidencia. |
| SEC-06 | Datos de salud cifrados en tránsito y en reposo; acceso mínimo necesario; bitácora de accesos del administrador. |
| SEC-07 | Notas privadas del administrador invisibles para el cliente. |
| SEC-08 | Cumplimiento de la legislación mexicana de protección de datos personales (LFPDPPP): aviso de privacidad, consentimiento explícito para datos sensibles de salud, derechos ARCO. ⚠️ Confirmar con asesoría legal. |
| SEC-09 | La IA nunca decide por sí sola en casos 🟠/🔴 ni envía rutinas sin aprobación. |
| SEC-10 | No enviar a la IA datos de identificación directa más allá de lo necesario (minimización). |

---

## 10. Requisitos no funcionales

| ID | Requisito |
|---|---|
| NFR-01 | Diseño adaptable a celular, tableta y escritorio (mobile-first: el cliente consulta la rutina en el gimnasio). |
| NFR-02 | Estilo deportivo, moderno, limpio y profesional; tonos azules, blanco y neutros. |
| NFR-03 | Idioma: español (México). Moneda: MXN. |
| NFR-04 | Carga rápida de la rutina; videos con carga diferida. |
| NFR-05 | Generación de rutina asíncrona con estado visible ("generando…"), reintentos y manejo de error de la IA. |
| NFR-06 | Disponibilidad objetivo y respaldos de base de datos (valores por definir). |
| NFR-07 | Accesibilidad básica (contraste, teclado, textos alternativos). |
| NFR-08 | Pruebas antes de abrir al público: registro, pagos, generación de rutinas, paneles y permisos. |

---

## 11. Pruebas de aceptación sugeridas
El documento pide validar con **clientes hipotéticos**. Casos mínimos:

| Caso | Perfil | Resultado esperado |
|---|---|---|
| C1 | Hombre, intermedio, hipertrofia, 4 días, gimnasio, sin lesiones | 🟢; Upper/Lower puntúa más alto; 12–16 series/músculo |
| C2 | Principiante, 2 días, casa sin equipo | 🟢; Full Body; solo ejercicios de peso corporal |
| C3 | Hipertrofia 5 días + fútbol 3 veces/semana | Distribución considera fatiga de eventos; no asigna pierna pesada el día previo al partido |
| C4 | Dolor de rodilla izquierda, sin diagnóstico, 4/10 | 🟠; ejercicios sustituidos; revisión del entrenador |
| C5 | Marca "dolor en el pecho durante el esfuerzo" | 🔴; no se genera rutina; el administrador recibe alerta |
| C6 | Diabetes tipo 2 controlada, sin síntomas | 🟠 por cadena condición→control→síntomas, no por etiqueta |
| C7 | Casa con mancuernas ajustables hasta 12 kg | La progresión no excede la carga disponible; sube repeticiones/tempo |
| C8 | Suscripción vencida | Bloquea contenido de pago y muestra opciones de renovación |

---

## 12. Ambigüedades y contradicciones detectadas ⚠️

| # | Hallazgo | Propuesta |
|---|---|---|
| 1 | Nombres de planes: el texto usa **Free / Plus / Premium**, pero el panel administrativo y un mockup dicen **Básico / Pro / Premium** | Usar Free / Plus / Premium (coincide con precios y tabla) |
| 2 | Precio en el texto: Plus "$219 / mes", Premium "$259 MXN / mes" (solo uno indica MXN) | Asumir ambos MXN; confirmar si incluye IVA |
| 3 | El plan Free dice "registro de cuenta gratuita" pero no define si recibe cuestionario o rutina | Free = solo contenido y rutina de muestra; sin cuestionario ni rutina personalizada |
| 4 | Mockup marca **Mi progreso** y **Mi suscripción** como "segunda etapa", pero el texto los describe como parte del panel; además pagos son necesarios para cobrar desde el día 1 | Definir MVP: ¿se cobra desde el lanzamiento? Si sí, pagos entra en etapa 1 |
| 5 | "Revisión durante la etapa inicial del servicio" implica que la aprobación podría quitarse después | Definir criterio para pasar a revisión por muestreo o solo casos naranja/rojo |
| 6 | Se mencionan "14 sistemas" pero se listan 13 y varios se repiten como estructura/modificador | Modelar como estructura base + modificadores (sección 5.4) |
| 7 | Numeración duplicada en suplementos (dos "10", total 35 vs. 36 reales) | Normalizar a 36 si se mantiene bicarbonato |
| 8 | El flujo rojo dice "Cliente paga → cuestionario → rojo". Otro punto dice cuestionario antes de contratar | Definir si el cuestionario se llena antes o después del pago y la política de reembolso/pausa si el resultado es rojo |
| 9 | Video "generado con IA" por ejercicio: no se define herramienta, costo ni validación técnica | Decidir entre videos propios (más confiable) y generados; si son generados, el entrenador los valida |
| 10 | Atención al cliente "directo en la plataforma": no define si es tickets o chat en vivo, ni SLA | Tickets en v1 |
| 11 | Notificaciones: no se define canal (in-app, correo, push) | In-app + correo |
| 12 | Nutrición: el cuestionario recoge mucha información pero no se define el entregable (calorías, macros, orientación) | Definir alcance; se sugiere orientación general sin plan dietético |
| 13 | Cobertura legal/regulatoria de datos de salud y de contenido de lesiones/suplementos | Revisión legal antes del lanzamiento |
| 14 | Cancelación, reembolsos y qué pasa con los datos al cancelar | Definir política |
| 15 | Quién carga las 50 lesiones, 35 suplementos y base de ejercicios con evidencia | Definir responsable del contenido y fuente de referencias |
| 16 | Embarazo se clasifica como naranja, pero es una condición que muchas guías piden valoración previa | Confirmar con el entrenador/ACSM |
| 17 | Proveedor de IA, costo por rutina y política de datos del proveedor sin definir | Elegir proveedor y firmar términos de tratamiento de datos |

---

## 13. Fases propuestas

| Fase | Alcance |
|---|---|
| **0. Definiciones** | Resolver sección 12; reglas del semáforo; formato del catálogo de ejercicios |
| **1. MVP** | Sitio público, registro/login, cuestionario, semáforo, perfil, generación con IA, panel admin (clientes, cuestionarios, rutinas, aprobación), panel cliente (inicio, entrenamiento, perfil, soporte), pagos básicos |
| **2. Seguimiento** | Mi progreso, evaluaciones periódicas, sugerencias de actualización de la IA, revisiones programadas, estadísticas Plus/Premium |
| **3. Contenido y Premium** | Suplementos, lesiones, tips, objetivos por etapas, historial comparativo, planificación para otros deportes, videos |
| **4. Mejora continua** | Optimización de reglas con datos reales, reducción de revisión manual donde sea seguro |

---

## 14. Trazabilidad
Fuente 1: *Contenido y estructura del Website* → secciones 3, 6, 7, 8, 9.
Fuente 2: *Motor operativo del Website* → secciones 5 y 11.

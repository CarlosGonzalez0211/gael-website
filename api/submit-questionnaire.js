// server/submit-questionnaire.ts
import { createClient as createClient2 } from "@supabase/supabase-js";

// src/engine/safety.ts
var ZONE_TO_JOINT = [
  [/hombro/i, "hombro"],
  [/codo/i, "codo"],
  [/mu[ñn]eca|mano/i, "mu\xF1eca"],
  [/cuello|cervical/i, "cuello"],
  [/lumbar|espalda|tor[aá]cica/i, "lumbar"],
  [/cadera/i, "cadera"],
  [/rodilla/i, "rodilla"],
  [/tobillo|pie/i, "tobillo"]
];
function jointsFromZones(zones = []) {
  const out = /* @__PURE__ */ new Set();
  for (const z of zones) for (const [re, j] of ZONE_TO_JOINT) if (re.test(z)) out.add(j);
  return [...out];
}
var HIGH_RISK_CONDITIONS = /* @__PURE__ */ new Set(["cardiaca", "arritmia", "cardio-otra", "epoc", "epilepsia", "esclerosis", "renal", "hepatica", "dm1"]);
function evaluateSafety(a) {
  const reasons = [];
  const needsInfo = [];
  let level = 0;
  const bump = (n, why) => {
    level = Math.max(level, n);
    reasons.push(why);
  };
  const flags = (a.banderas ?? []).filter((f) => f !== "ninguno");
  if (!a.banderas || a.banderas.length === 0) needsInfo.push("No se respondi\xF3 el cribado de s\xEDntomas de alarma.");
  if (flags.length) bump(2, `S\xEDntomas de alarma reportados: ${flags.join(", ")}.`);
  const conds = a.tieneCondicion === "si" ? a.condiciones ?? [] : [];
  if (conds.length) {
    const control = a.condicionControlada;
    const meds = a.tomaMedicamentos === "si";
    if (control === "no") bump(2, "Condici\xF3n m\xE9dica reportada como no controlada por un profesional.");
    else if (control === "nose") {
      bump(1, "No est\xE1 claro si la condici\xF3n m\xE9dica est\xE1 controlada.");
      needsInfo.push("Confirmar si la condici\xF3n m\xE9dica est\xE1 controlada y bajo qu\xE9 tratamiento.");
    } else {
      const risky = conds.filter((c) => HIGH_RISK_CONDITIONS.has(c));
      bump(1, risky.length ? "Condici\xF3n cr\xF3nica de mayor riesgo, controlada: requiere revisi\xF3n del entrenador antes de definir intensidad." : "Condici\xF3n cr\xF3nica conocida y controlada: se adaptan ejercicios, volumen o intensidad.");
      if (meds) reasons.push("Toma medicaci\xF3n que puede modificar la respuesta al esfuerzo.");
    }
    if (conds.includes("embarazo")) {
      bump(1, "Embarazo: requiere adaptaci\xF3n espec\xEDfica y revisi\xF3n del entrenador.");
      needsInfo.push("Autorizaci\xF3n o indicaciones del m\xE9dico tratante.");
    }
    if (conds.includes("tca")) {
      bump(1, "Trastorno de la alimentaci\xF3n: requiere revisi\xF3n del entrenador.");
      needsInfo.push("Indicaciones del profesional que le da seguimiento.");
    }
  }
  const zones = a.tieneLesion === "si" ? a.zonas ?? [] : [];
  const details = a.detalleZonas ?? {};
  for (const z of zones) {
    const d = details[z] ?? {};
    const intensity = Number(d.intensidad ?? 0);
    const dx = d.diagnostico;
    if (intensity >= 8 && dx !== "si") bump(2, `Dolor severo (${intensity}/10) en ${z} sin diagn\xF3stico m\xE9dico.`);
    else if (intensity >= 5 && d.tiempo === "menos1s" && dx !== "si") bump(2, `Dolor reciente e intenso en ${z} sin evaluar.`);
    else bump(1, `Dolor o lesi\xF3n en ${z}${dx === "si" && d.diagnosticoTexto ? ` (${d.diagnosticoTexto})` : ""}: se evitan o sustituyen movimientos que la cargan.`);
    if (dx !== "si") needsInfo.push(`Diagn\xF3stico m\xE9dico de ${z}, si existe.`);
  }
  if (a.tomaMedicamentos === "si" && level === 0) bump(1, "Medicaci\xF3n regular reportada.");
  if (a.cirugias === "si") bump(1, "Antecedente quir\xFArgico relevante.");
  if (a.fracturas === "si" && level === 0) bump(1, "Antecedente de fractura, luxaci\xF3n o lesi\xF3n importante.");
  if (a.hospitalizacion === "si") bump(1, "Hospitalizaci\xF3n reciente: confirmar estado actual.");
  const semaforo = level === 2 ? "rojo" : level === 1 ? "naranja" : "verde";
  if (semaforo === "verde") reasons.push("Sin s\xEDntomas de alarma, condiciones ni limitaciones que requieran precauciones.");
  return { semaforo, reasons, restrictedJoints: jointsFromZones(zones), needsInfo: [...new Set(needsInfo)] };
}

// src/data/exercises.ts
var E = (e) => e;
var EXERCISES = [
  E({
    id: "press-banca",
    name: "Press de banca con barra",
    primary: "pecho",
    secondary: ["tr\xEDceps", "hombros"],
    equip: ["gym", "barra-olimpica", "barra-recta"],
    minLevel: "principiante",
    stress: ["hombro", "mu\xF1eca"],
    pattern: "empuje horizontal",
    how: "Esc\xE1pulas juntas y abajo, pies firmes. Baja la barra controlada al pecho medio y empuja sin despegar la espalda del banco.",
    mistakes: ["Rebotar la barra", "Codos muy abiertos", "Despegar gl\xFAteos"],
    variants: ["Press con mancuernas", "Press inclinado"]
  }),
  E({
    id: "press-mancuernas",
    name: "Press con mancuernas",
    primary: "pecho",
    secondary: ["tr\xEDceps", "hombros"],
    equip: ["gym", "mancuernas"],
    minLevel: "principiante",
    stress: ["hombro"],
    pattern: "empuje horizontal",
    how: "Mancuernas a la altura del pecho, codos a unos 45\xB0. Empuja hacia arriba y une sin chocar.",
    mistakes: ["Rango corto", "Mu\xF1ecas dobladas"],
    variants: ["Press inclinado", "Press en suelo"]
  }),
  E({
    id: "press-inclinado",
    name: "Press inclinado con mancuernas",
    primary: "pecho",
    secondary: ["hombros", "tr\xEDceps"],
    equip: ["gym", "mancuernas"],
    minLevel: "intermedio",
    stress: ["hombro"],
    pattern: "empuje inclinado",
    how: "Banco a 30\xB0. Controla la bajada y empuja en l\xEDnea hacia el techo.",
    mistakes: ["Banco muy vertical", "Arquear lumbar"],
    variants: ["Press inclinado con barra"]
  }),
  E({
    id: "flexiones",
    name: "Flexiones",
    primary: "pecho",
    secondary: ["tr\xEDceps", "hombros", "core"],
    equip: ["peso-corporal"],
    minLevel: "principiante",
    stress: ["mu\xF1eca", "hombro"],
    pattern: "empuje horizontal",
    how: "Cuerpo en l\xEDnea recta, codos a 45\xB0. Baja hasta rozar el pecho y empuja.",
    mistakes: ["Cadera ca\xEDda", "Cabeza adelantada"],
    variants: ["Flexiones inclinadas", "Flexiones con rodillas"]
  }),
  E({
    id: "aperturas-polea",
    name: "Aperturas en polea",
    primary: "pecho",
    secondary: [],
    equip: ["gym", "polea", "bandas"],
    minLevel: "intermedio",
    stress: ["hombro"],
    pattern: "aislamiento pecho",
    how: "Ligera flexi\xF3n de codo fija, abraza hacia el centro apretando el pecho.",
    mistakes: ["Convertirlo en press", "Balancear el tronco"],
    variants: ["Aperturas con mancuernas"]
  }),
  E({
    id: "dominadas",
    name: "Dominadas",
    primary: "espalda",
    secondary: ["b\xEDceps", "core"],
    equip: ["gym", "dominadas"],
    minLevel: "intermedio",
    stress: ["hombro", "codo"],
    pattern: "tracci\xF3n vertical",
    how: "Agarre algo m\xE1s ancho que hombros. Lleva el pecho a la barra bajando esc\xE1pulas.",
    mistakes: ["Columpiarse", "Rango incompleto"],
    variants: ["Jal\xF3n al pecho", "Dominadas asistidas con banda"]
  }),
  E({
    id: "jalon-pecho",
    name: "Jal\xF3n al pecho",
    primary: "espalda",
    secondary: ["b\xEDceps"],
    equip: ["gym", "polea", "multi", "bandas"],
    minLevel: "principiante",
    stress: ["hombro"],
    pattern: "tracci\xF3n vertical",
    how: "Pecho alto, tira de la barra hacia la clav\xEDcula llevando codos al suelo.",
    mistakes: ["Inclinarse hacia atr\xE1s", "Tirar con los brazos"],
    variants: ["Dominadas", "Jal\xF3n unilateral"]
  }),
  E({
    id: "remo-barra",
    name: "Remo con barra",
    primary: "espalda",
    secondary: ["b\xEDceps", "posterior"],
    equip: ["gym", "barra-olimpica", "barra-recta"],
    minLevel: "intermedio",
    stress: ["lumbar", "codo"],
    pattern: "tracci\xF3n horizontal",
    how: "Tronco inclinado con espalda neutra. Lleva la barra al abdomen sin impulso.",
    mistakes: ["Redondear la espalda", "Usar impulso"],
    variants: ["Remo con mancuerna", "Remo en polea"]
  }),
  E({
    id: "remo-mancuerna",
    name: "Remo con mancuerna a una mano",
    primary: "espalda",
    secondary: ["b\xEDceps"],
    equip: ["gym", "mancuernas", "kettlebells"],
    minLevel: "principiante",
    stress: ["codo"],
    pattern: "tracci\xF3n horizontal",
    how: "Apoya una mano en un banco. Tira del codo hacia la cadera sin rotar el tronco.",
    mistakes: ["Rotar el tronco", "Rango corto"],
    variants: ["Remo en polea baja"]
  }),
  E({
    id: "remo-banda",
    name: "Remo con banda",
    primary: "espalda",
    secondary: ["b\xEDceps"],
    equip: ["bandas", "bandas-tubulares", "trx", "polea"],
    minLevel: "principiante",
    stress: ["codo"],
    pattern: "tracci\xF3n horizontal",
    how: "Ancla la banda a la altura del pecho, tira llevando codos atr\xE1s y junta esc\xE1pulas.",
    mistakes: ["Encogerse de hombros"],
    variants: ["Remo en TRX"]
  }),
  E({
    id: "press-militar",
    name: "Press militar con mancuernas",
    primary: "hombros",
    secondary: ["tr\xEDceps"],
    equip: ["gym", "mancuernas", "barra-olimpica"],
    minLevel: "principiante",
    stress: ["hombro", "lumbar"],
    pattern: "empuje vertical",
    how: "Core firme, empuja sobre la cabeza sin arquear la zona lumbar.",
    mistakes: ["Arquear la espalda", "Rango corto"],
    variants: ["Press con banda", "Pike push-up"]
  }),
  E({
    id: "pike-pushup",
    name: "Flexiones en pica",
    primary: "hombros",
    secondary: ["tr\xEDceps"],
    equip: ["peso-corporal"],
    minLevel: "intermedio",
    stress: ["hombro", "mu\xF1eca"],
    pattern: "empuje vertical",
    how: "Cadera alta en V invertida. Baja la cabeza entre las manos y empuja.",
    mistakes: ["Cadera baja"],
    variants: ["Flexiones inclinadas con pies elevados"]
  }),
  E({
    id: "elevaciones-laterales",
    name: "Elevaciones laterales",
    primary: "hombros",
    secondary: [],
    equip: ["gym", "mancuernas", "bandas"],
    minLevel: "principiante",
    stress: ["hombro"],
    pattern: "aislamiento hombro",
    how: "Ligera inclinaci\xF3n, sube hasta la altura de hombros con codos algo flexionados.",
    mistakes: ["Impulso con el tronco", "Subir con el trapecio"],
    variants: ["Elevaciones en polea"]
  }),
  E({
    id: "curl-biceps",
    name: "Curl de b\xEDceps con mancuernas",
    primary: "b\xEDceps",
    secondary: [],
    equip: ["gym", "mancuernas", "kettlebells", "bandas"],
    minLevel: "principiante",
    stress: ["codo", "mu\xF1eca"],
    pattern: "flexi\xF3n de codo",
    how: "Codos pegados al torso, sube controlado y baja en 2\u20133 segundos.",
    mistakes: ["Balancear", "Codos adelantados"],
    variants: ["Curl martillo", "Curl con barra"]
  }),
  E({
    id: "curl-martillo",
    name: "Curl martillo",
    primary: "b\xEDceps",
    secondary: ["antebrazo"],
    equip: ["gym", "mancuernas", "kettlebells"],
    minLevel: "principiante",
    stress: ["codo"],
    pattern: "flexi\xF3n de codo",
    how: "Agarre neutro, codos fijos junto al cuerpo.",
    mistakes: ["Impulso"],
    variants: ["Curl con banda"]
  }),
  E({
    id: "triceps-polea",
    name: "Extensi\xF3n de tr\xEDceps en polea",
    primary: "tr\xEDceps",
    secondary: [],
    equip: ["gym", "polea", "bandas"],
    minLevel: "principiante",
    stress: ["codo"],
    pattern: "extensi\xF3n de codo",
    how: "Codos pegados, extiende completo y vuelve controlado.",
    mistakes: ["Abrir codos", "Inclinarse sobre la polea"],
    variants: ["Fondos en banco"]
  }),
  E({
    id: "fondos-banco",
    name: "Fondos en banco",
    primary: "tr\xEDceps",
    secondary: ["pecho", "hombros"],
    equip: ["peso-corporal", "banco-plano", "banco-ajustable"],
    minLevel: "principiante",
    stress: ["hombro", "mu\xF1eca"],
    pattern: "extensi\xF3n de codo",
    how: "Manos en el borde, baja hasta ~90\xB0 de codo sin hundir los hombros.",
    mistakes: ["Bajar demasiado", "Hombros hacia adelante"],
    variants: ["Extensi\xF3n sobre la cabeza"]
  }),
  E({
    id: "extension-overhead",
    name: "Extensi\xF3n de tr\xEDceps sobre la cabeza",
    primary: "tr\xEDceps",
    secondary: [],
    equip: ["gym", "mancuernas", "polea", "bandas", "kettlebells"],
    minLevel: "intermedio",
    stress: ["codo", "hombro"],
    pattern: "extensi\xF3n de codo",
    how: "Codos apuntando al frente, baja detr\xE1s de la cabeza y extiende.",
    mistakes: ["Abrir codos"],
    variants: ["Extensi\xF3n en polea"]
  }),
  E({
    id: "sentadilla",
    name: "Sentadilla con barra",
    primary: "cu\xE1driceps",
    secondary: ["posterior", "core"],
    equip: ["gym", "barra-olimpica", "rack"],
    minLevel: "intermedio",
    stress: ["rodilla", "lumbar", "cadera"],
    pattern: "sentadilla",
    how: "Barra estable sobre trapecio, pecho alto. Baja con control hasta paralelo o m\xE1s y sube empujando el suelo.",
    mistakes: ["Rodillas hacia dentro", "Talones levantados", "Redondear lumbar"],
    variants: ["Sentadilla goblet", "Prensa"]
  }),
  E({
    id: "sentadilla-goblet",
    name: "Sentadilla goblet",
    primary: "cu\xE1driceps",
    secondary: ["posterior", "core"],
    equip: ["gym", "mancuernas", "kettlebells"],
    minLevel: "principiante",
    stress: ["rodilla"],
    pattern: "sentadilla",
    how: "Sost\xE9n la carga al pecho, baja con torso erguido y rodillas siguiendo la l\xEDnea de los pies.",
    mistakes: ["Torso inclinado"],
    variants: ["Sentadilla en caja"]
  }),
  E({
    id: "sentadilla-peso-corporal",
    name: "Sentadilla con peso corporal",
    primary: "cu\xE1driceps",
    secondary: ["posterior"],
    equip: ["peso-corporal"],
    minLevel: "principiante",
    stress: ["rodilla"],
    pattern: "sentadilla",
    how: "Pies al ancho de hombros, baja con control y sube empujando el suelo.",
    mistakes: ["Rodillas hacia dentro"],
    variants: ["Sentadilla a caja", "Sentadilla b\xFAlgara"]
  }),
  E({
    id: "prensa",
    name: "Prensa de piernas",
    primary: "cu\xE1driceps",
    secondary: ["posterior"],
    equip: ["gym", "prensa"],
    minLevel: "principiante",
    stress: ["rodilla"],
    pattern: "sentadilla guiada",
    how: "Espalda pegada al respaldo. Baja hasta ~90\xB0 de rodilla sin que la cadera se despegue.",
    mistakes: ["Cadera despegada", "Bloquear rodillas"],
    variants: ["Sentadilla goblet"]
  }),
  E({
    id: "zancadas",
    name: "Zancadas caminando",
    primary: "cu\xE1driceps",
    secondary: ["posterior"],
    equip: ["peso-corporal", "mancuernas"],
    minLevel: "principiante",
    stress: ["rodilla", "cadera"],
    pattern: "unilateral",
    how: "Paso largo, rodilla delantera alineada con el pie, baja vertical.",
    mistakes: ["Paso corto", "Rodilla hacia dentro"],
    variants: ["Zancada inversa", "Sentadilla b\xFAlgara"]
  }),
  E({
    id: "extension-pierna",
    name: "Extensi\xF3n de piernas",
    primary: "cu\xE1driceps",
    secondary: [],
    equip: ["gym", "ext-pierna"],
    minLevel: "principiante",
    stress: ["rodilla"],
    pattern: "aislamiento cu\xE1driceps",
    how: "Sube con control y pausa un segundo arriba.",
    mistakes: ["Impulso"],
    variants: ["Sentadilla b\xFAlgara"]
  }),
  E({
    id: "peso-muerto-rumano",
    name: "Peso muerto rumano",
    primary: "posterior",
    secondary: ["espalda", "core"],
    equip: ["gym", "barra-olimpica", "barra-recta", "mancuernas", "kettlebells"],
    minLevel: "principiante",
    stress: ["lumbar", "cadera"],
    pattern: "bisagra de cadera",
    how: "Rodillas ligeramente flexionadas, lleva la cadera atr\xE1s con espalda neutra hasta sentir el estiramiento.",
    mistakes: ["Redondear la espalda", "Flexionar de m\xE1s las rodillas"],
    variants: ["Buenos d\xEDas", "Puente de gl\xFAteo"]
  }),
  E({
    id: "puente-gluteo",
    name: "Puente de gl\xFAteo",
    primary: "posterior",
    secondary: ["core"],
    equip: ["peso-corporal", "mancuernas", "barra-olimpica", "discos"],
    minLevel: "principiante",
    stress: ["lumbar"],
    pattern: "extensi\xF3n de cadera",
    how: "Espalda apoyada, sube la cadera apretando gl\xFAteos y evita hiperextender lumbar.",
    mistakes: ["Arquear lumbar"],
    variants: ["Hip thrust", "Puente a una pierna"]
  }),
  E({
    id: "curl-femoral",
    name: "Curl femoral",
    primary: "posterior",
    secondary: [],
    equip: ["gym", "curl-femoral"],
    minLevel: "principiante",
    stress: ["rodilla"],
    pattern: "flexi\xF3n de rodilla",
    how: "Cadera apoyada, flexiona controlando la fase exc\xE9ntrica.",
    mistakes: ["Despegar cadera"],
    variants: ["Curl n\xF3rdico asistido"]
  }),
  E({
    id: "curl-femoral-suelo",
    name: "Curl de isquios con deslizamiento",
    primary: "posterior",
    secondary: ["core"],
    equip: ["peso-corporal", "colchoneta"],
    minLevel: "intermedio",
    stress: ["rodilla"],
    pattern: "flexi\xF3n de rodilla",
    how: "Puente de gl\xFAteo y desliza los talones hacia afuera y de vuelta con control.",
    mistakes: ["Cadera ca\xEDda"],
    variants: ["Puente de gl\xFAteo"]
  }),
  E({
    id: "elevacion-talones",
    name: "Elevaci\xF3n de talones",
    primary: "pantorrillas",
    secondary: [],
    equip: ["peso-corporal", "gym", "mancuernas"],
    minLevel: "principiante",
    stress: ["tobillo"],
    pattern: "plantiflexi\xF3n",
    how: "Sube al m\xE1ximo, pausa arriba y baja hasta estirar por completo.",
    mistakes: ["Rebotar", "Rango corto"],
    variants: ["A una pierna"]
  }),
  E({
    id: "plancha",
    name: "Plancha",
    primary: "core",
    secondary: ["hombros"],
    equip: ["peso-corporal", "colchoneta"],
    minLevel: "principiante",
    stress: ["hombro"],
    pattern: "estabilidad",
    how: "Cuerpo en l\xEDnea, gl\xFAteos y abdomen firmes. Respira sin perder la posici\xF3n.",
    mistakes: ["Cadera ca\xEDda", "Cadera muy alta"],
    variants: ["Plancha lateral", "Dead bug"]
  }),
  E({
    id: "dead-bug",
    name: "Dead bug",
    primary: "core",
    secondary: [],
    equip: ["peso-corporal", "colchoneta"],
    minLevel: "principiante",
    stress: [],
    pattern: "estabilidad",
    how: "Espalda baja pegada al suelo, extiende brazo y pierna contrarios sin perder contacto.",
    mistakes: ["Arquear lumbar"],
    variants: ["Plancha"]
  }),
  E({
    id: "crunch-polea",
    name: "Crunch en polea",
    primary: "core",
    secondary: [],
    equip: ["gym", "polea", "bandas"],
    minLevel: "intermedio",
    stress: ["lumbar", "cuello"],
    pattern: "flexi\xF3n de tronco",
    how: "Redondea el tronco llevando costillas hacia la pelvis, sin tirar con los brazos.",
    mistakes: ["Tirar con los brazos"],
    variants: ["Dead bug"]
  })
];

// src/engine/generator.ts
var SPLIT_BONUS = 6;
var BASE_SETS = 13;
var GOAL_LABEL = {
  hipertrofia: "Hipertrofia",
  grasa: "P\xE9rdida de grasa",
  recomposicion: "Recomposici\xF3n corporal",
  fuerza: "Fuerza y rendimiento",
  salud: "Salud y movilidad"
};
var LEVELS = ["principiante", "intermedio", "avanzado"];
var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
function calcImc(kg, cm) {
  return kg && cm ? Math.round(kg / (cm / 100) ** 2 * 10) / 10 : void 0;
}
function calcTdee(a) {
  const { pesoKg: w, estaturaCm: h, edad: age, sexo } = a;
  if (!w || !h || !age) return void 0;
  const bmr = 10 * w + 6.25 * h - 5 * age + (sexo === "Mujer" ? -161 : sexo === "Hombre" ? 5 : -78);
  const f = { sedentaria: 1.2, poco: 1.375, moderada: 1.55, muy: 1.725, fisico: 1.8 }[a.actividad] ?? 1.375;
  return Math.round(bmr * f);
}
function inferLevel(a) {
  const tiempo = { "<3m": 0, "3-6m": 1, "6-12m": 2, "1-2a": 3, "2-5a": 4, ">5a": 5 }[a.tiempoTotal] ?? 0;
  const fam = a.familiaridad ? Object.values(a.familiaridad) : [];
  const famAvg = fam.length ? fam.reduce((x, y) => x + Number(y), 0) / fam.length : 1;
  const score = tiempo + (Number(a.constancia ?? 1) - 1) * 0.5 + (famAvg - 1) * 0.7;
  let lvl = score < 3.5 ? 0 : score < 7.5 ? 1 : 2;
  const self = { principiante: 0, intermedio: 1, avanzado: 2 }[a.autoNivel];
  if (self !== void 0) lvl = Math.min(lvl, self);
  if (a.entrenado === "nunca") lvl = 0;
  return LEVELS[lvl];
}
function intensityFor(level, semaforo) {
  const base = { principiante: { rpe: "7\u20138", rir: 3 }, intermedio: { rpe: "8\u20139", rir: 2 }, avanzado: { rpe: "8\u201310", rir: 1 } }[level];
  const extra = semaforo === "naranja" ? 1 : 0;
  return { rpe: base.rpe, rir: Math.min(4, base.rir + extra), text: `RPE ${base.rpe}${extra ? " (reducido por precauciones)" : ""}` };
}
function buildProfile(a, safety) {
  const goal = a.objetivo ?? "hipertrofia";
  const level = inferLevel(a);
  const days = clamp(Number(a.dias ?? 3), 1, 7);
  const minutes = { "<45": 40, "45-60": 55, "60-90": 75, "90-120": 105, ">120": 130 }[a.duracion] ?? 60;
  const location = a.lugar ?? "gimnasio";
  const avail = /* @__PURE__ */ new Set(["peso-corporal"]);
  if (location === "gimnasio") avail.add("gym");
  if (location === "casa-equipo") (a.equipo ?? []).forEach((e) => avail.add(e));
  const sports = a.otraActividad === "si" ? a.deportes ?? [] : [];
  const heavyEventDays = [...new Set(sports.filter((s) => s.prioridad === "alta" || s.tipo === "competencia").flatMap((s) => s.dias ?? []))];
  const sportDays = [...new Set(sports.flatMap((s) => s.dias ?? []))];
  const avoid = String(a.evita ?? "").toLowerCase().split(/[,;\n]/).map((s) => s.trim()).filter((s) => s.length > 2);
  let rec = 3;
  const notes = [];
  const sleep = { "<5": -1.5, "5-6": -1, "6-7": -0.25, "7-8": 0.5, "8-9": 0.75, ">9": 0.25 }[a.sueno] ?? 0;
  rec += sleep + (Number(a.calidadSueno ?? 3) - 3) * 0.2 - (Number(a.estres ?? 3) - 3) * 0.3;
  if (a.actividad === "fisico") rec -= 0.75;
  if (a.pasos === ">10k") rec -= 0.25;
  if (a.afectaRecuperacion === "mucho") rec -= 0.5;
  rec -= Math.min(1, sportDays.length * 0.25);
  rec = clamp(Math.round(rec * 10) / 10, 1, 5);
  let f = 1 + (rec - 3) * 0.08;
  if (rec <= 2.5) notes.push("Recuperaci\xF3n limitada (sue\xF1o, estr\xE9s o carga externa): volumen reducido.");
  if (minutes <= 45) {
    f -= 0.1;
    notes.push("Sesiones cortas: volumen reducido.");
  }
  if (goal === "hipertrofia") f += 0.08;
  if (goal === "salud") f -= 0.15;
  if (goal === "fuerza") f -= 0.05;
  if (sportDays.length >= 2) {
    f -= 0.08;
    notes.push("Otros deportes durante la semana: volumen moderado.");
  }
  if (safety.semaforo === "naranja") {
    f -= 0.1;
    notes.push("Precauciones de seguridad: volumen moderado.");
  }
  const setsPerMuscle = clamp(Math.round(BASE_SETS * f), 8, 18);
  const maxDumbbell = Number(a.cargas?.mancuernaMax) || void 0;
  return { goal, level, days, minutes, location, avail, avoid, joints: safety.restrictedJoints.length ? safety.restrictedJoints : jointsFromZones(a.zonas), heavyEventDays, sportDays, recovery: rec, setsPerMuscle, setsNotes: notes, imc: calcImc(a.pesoKg, a.estaturaCm), tdee: calcTdee(a), semaforo: safety.semaforo, maxDumbbell };
}
var G = (h, g, r, f, s) => ({ hipertrofia: h, grasa: g, recomposicion: r, fuerza: f, salud: s });
var SYSTEMS = [
  { id: "upper-lower", name: "Upper / Lower", kind: "split", base: "upperlower", days: [3, 5], ideal: 4, goals: G(95, 80, 90, 90, 75), demand: 3, minLevel: 0, minutes: 65, when: "Distribuci\xF3n equilibrada con buena frecuencia por m\xFAsculo." },
  { id: "torso-pierna", name: "Torso / Pierna", kind: "split", base: "torsopierna", days: [3, 5], ideal: 4, goals: G(92, 78, 88, 85, 72), demand: 3, minLevel: 0, minutes: 65, when: "Distribuye el volumen entre torso y pierna." },
  { id: "ppl", name: "Push / Pull / Legs", kind: "split", base: "ppl", days: [3, 6], ideal: 5, goals: G(95, 75, 85, 70, 60), demand: 4, minLevel: 1, minutes: 60, when: "Mayor disponibilidad y volumen; requiere buena recuperaci\xF3n." },
  { id: "push-pull", name: "Push / Pull", kind: "split", base: "pushpull", days: [2, 5], ideal: 4, goals: G(80, 75, 78, 70, 70), demand: 3, minLevel: 0, minutes: 60, when: "Rutinas sencillas con \xE9nfasis en empuje y tracci\xF3n." },
  { id: "bro", name: "Split por grupo muscular (Bro Split)", kind: "split", base: "bro", days: [4, 6], ideal: 5, goals: G(88, 60, 70, 50, 45), demand: 4, minLevel: 1, minutes: 70, when: "Alta disponibilidad y preferencia por sesiones especializadas." },
  { id: "hibrido", name: "H\xEDbrido (Upper / Lower + PPL)", kind: "split", base: "upperlower", days: [3, 6], ideal: 5, goals: G(85, 75, 82, 75, 65), demand: 4, minLevel: 1, minutes: 65, when: "Cuando ning\xFAn sistema puro encaja perfectamente." },
  { id: "ul-esp", name: "Upper / Lower + especializaci\xF3n", kind: "split", base: "upperlower", days: [3, 5], ideal: 4, goals: G(90, 60, 75, 55, 40), demand: 4, minLevel: 1, minutes: 70, esp: true, when: "Distribuci\xF3n general m\xE1s un m\xFAsculo prioritario." },
  { id: "ppl-esp", name: "PPL + especializaci\xF3n", kind: "split", base: "ppl", days: [4, 6], ideal: 5, goals: G(88, 55, 70, 50, 35), demand: 5, minLevel: 1, minutes: 70, esp: true, when: "Alta frecuencia con prioridad muscular y buena recuperaci\xF3n." },
  { id: "full-body", name: "Full Body", kind: "full", base: "full", days: [2, 4], ideal: 3, goals: G(78, 88, 85, 80, 90), demand: 2, minLevel: 0, minutes: 70, when: "Pocos d\xEDas, principiantes o alta frecuencia por m\xFAsculo." },
  { id: "full-esp", name: "Full Body + especializaci\xF3n", kind: "full", base: "full", days: [2, 4], ideal: 3, goals: G(80, 65, 72, 65, 50), demand: 3, minLevel: 1, minutes: 75, esp: true, when: "Pocos d\xEDas con prioridad en una zona." },
  { id: "concurrente", name: "Concurrente (fuerza + hipertrofia + deporte)", kind: "mod", base: "upperlower", days: [3, 6], ideal: 4, goals: G(70, 75, 75, 80, 70), demand: 3, minLevel: 1, minutes: 60, concurrent: true, when: "Gimnasio combinado con otro deporte importante." },
  { id: "fuerza", name: "Orientado a fuerza", kind: "mod", base: "upperlower", days: [2, 5], ideal: 4, goals: G(60, 40, 50, 100, 55), demand: 4, minLevel: 1, minutes: 75, strength: true, when: "Objetivo principal: fuerza." },
  { id: "calistenia", name: "Calistenia", kind: "mod", base: "ppl", days: [2, 6], ideal: 4, goals: G(65, 70, 70, 65, 80), demand: 3, minLevel: 0, minutes: 55, calis: true, when: "Poco equipamiento o preferencia por calistenia." },
  { id: "circuitos", name: "Circuitos / estaciones", kind: "mod", base: "circuit", days: [2, 5], ideal: 3, goals: G(40, 90, 70, 35, 85), demand: 2, minLevel: 0, minutes: 45, when: "Condicionamiento, sesiones din\xE1micas o poco tiempo." },
  { id: "deporte", name: "Orientado a deporte", kind: "mod", base: "full", days: [2, 5], ideal: 3, goals: G(45, 60, 55, 70, 80), demand: 2, minLevel: 0, minutes: 55, sport: true, when: "El deporte tiene prioridad y hay competencias en el calendario." }
];
function coverage(p) {
  const muscles = ["pecho", "espalda", "hombros", "b\xEDceps", "tr\xEDceps", "cu\xE1driceps", "posterior", "core"];
  const ok2 = muscles.filter((m) => candidates(m, p, "avanzado").length >= 2).length;
  return ok2 / muscles.length;
}
function scoreSystems(p, a) {
  const cov = coverage(p);
  const pref = String(a.evita ?? "").toLowerCase();
  return SYSTEMS.map((s) => {
    const good = [];
    const bad = [];
    const rate = (label, v, goodTxt, badTxt) => {
      if (v >= 85) good.push(goodTxt);
      if (v <= 50) bad.push(badTxt);
      return v * 0 + v;
    };
    const dOut = p.days < s.days[0] ? s.days[0] - p.days : p.days > s.days[1] ? p.days - s.days[1] : 0;
    const days = rate("d\xEDas", clamp(dOut ? 100 - dOut * 30 : 100 - Math.abs(p.days - s.ideal) * 7, 0, 100), `Se ajusta a tus ${p.days} d\xEDas`, `Pensado para ${s.days[0]}\u2013${s.days[1]} d\xEDas y tienes ${p.days}`);
    const goal = rate("objetivo", s.goals[p.goal], `Muy compatible con tu objetivo (${GOAL_LABEL[p.goal].toLowerCase()})`, `Poco orientado a tu objetivo`);
    let equip = s.calis ? p.location === "casa-sin" || p.avail.has("dominadas") ? 100 : p.location === "gimnasio" ? 60 : 70 : clamp(cov * 100, 0, 100);
    equip = rate("equipo", equip, "Tu equipo es suficiente para este sistema", "Tu equipo limita este sistema");
    const mDiff = Math.abs(p.minutes - s.minutes);
    const time = rate("tiempo", clamp(100 - Math.max(0, s.minutes - p.minutes) * 2.2 - Math.max(0, mDiff - 25) * 0.4, 0, 100), `Cabe en tus ~${p.minutes} min por sesi\xF3n`, `Sus sesiones suelen ser m\xE1s largas que tu tiempo disponible`);
    const rec = rate("recuperaci\xF3n", clamp(100 - Math.max(0, s.demand - p.recovery) * 28, 20, 100), "Exige una recuperaci\xF3n acorde a la tuya", "Su demanda supera tu recuperaci\xF3n estimada");
    const exp = rate("experiencia", LEVELS.indexOf(p.level) >= s.minLevel ? 100 : 55, "Adecuado para tu experiencia", "Requiere m\xE1s experiencia");
    let sport = 80;
    if (p.heavyEventDays.length || p.sportDays.length >= 2) {
      sport = s.sport || s.concurrent ? 100 : s.base === "full" || s.base === "circuit" ? 85 : s.base === "ppl" || s.base === "bro" ? 50 : 70;
      if (s.demand >= 4) sport -= 15;
    }
    sport = rate("deporte", clamp(sport, 0, 100), "Compatible con tus deportes y competencias", "Choca con la carga de tus otros deportes");
    const prefScore = rate("preferencias", /full ?body/.test(pref) && s.kind === "full" || /split|bro/.test(pref) && s.id === "bro" ? 30 : 85, "Respeta tus preferencias", "Incluye algo que dijiste querer evitar");
    const inj = p.joints.length ? s.strength ? 55 : s.calis && p.joints.some((j) => ["hombro", "mu\xF1eca", "codo"].includes(j)) ? 50 : 85 : 100;
    rate("lesiones", inj, "", "Menos compatible con tus restricciones");
    const w = { days: 18, goal: 16, equip: 14, time: 10, rec: 9, exp: 8, sport: 10, pref: 4, inj: 11 };
    const sum = w.days + w.goal + w.equip + w.time + w.rec + w.exp + w.sport + w.pref + w.inj;
    let score = (days * w.days + goal * w.goal + equip * w.equip + time * w.time + rec * w.rec + exp * w.exp + sport * w.sport + prefScore * w.pref + inj * w.inj) / sum;
    if (s.kind === "split") {
      score += SPLIT_BONUS;
      good.push("M\xE9todo base: los splits son la opci\xF3n principal en la mayor\xEDa de los casos");
    }
    if (s.esp && p.level === "principiante") score -= 8;
    if (dOut > 0) score = Math.min(score, 72);
    return { id: s.id, name: s.name, score: Math.round(clamp(score * 0.9, 0, 100)), reasons: good.filter(Boolean), penalties: bad };
  }).sort((x, y) => y.score - x.score);
}
var PUSH = ["pecho", "hombros", "tr\xEDceps"];
var PULL = ["espalda", "b\xEDceps"];
var LEGS = ["cu\xE1driceps", "posterior", "pantorrillas"];
var UPPER = ["pecho", "espalda", "hombros", "b\xEDceps", "tr\xEDceps"];
var LOWER = ["cu\xE1driceps", "posterior", "pantorrillas", "core"];
function templates(base, n, torso = false) {
  const U = { name: torso ? "Torso" : "Upper", muscles: UPPER };
  const L = { name: torso ? "Pierna" : "Lower", muscles: LOWER };
  switch (base) {
    case "upperlower":
    case "torsopierna": {
      const seq = [U, L, U, L, U, L];
      if (n === 1) return [{ name: "Cuerpo completo", muscles: [...UPPER, "cu\xE1driceps", "posterior", "core"] }];
      return seq.slice(0, Math.min(n, 6)).map((t, i) => ({ ...t, name: `${t.name} ${Math.floor(i / 2) + 1}` }));
    }
    case "ppl": {
      const seq = [{ name: "Push", muscles: PUSH }, { name: "Pull", muscles: [...PULL, "core"] }, { name: "Legs", muscles: LEGS }];
      return Array.from({ length: Math.min(n, 6) }, (_, i) => ({ ...seq[i % 3], name: `${seq[i % 3].name} ${Math.floor(i / 3) + 1}` }));
    }
    case "pushpull": {
      const seq = [{ name: "Push", muscles: PUSH }, { name: "Pull", muscles: [...PULL, "core"] }, { name: "Piernas", muscles: LEGS }, { name: "Push", muscles: PUSH }, { name: "Pull", muscles: [...PULL, "core"] }];
      return seq.slice(0, Math.min(n, 5)).map((t, i) => ({ ...t, name: `${t.name} ${i < 3 ? 1 : 2}` }));
    }
    case "bro": {
      const all = n >= 5 ? [{ name: "Pecho", muscles: ["pecho", "core"] }, { name: "Espalda", muscles: ["espalda"] }, { name: "Hombros", muscles: ["hombros", "core"] }, { name: "Piernas", muscles: ["cu\xE1driceps", "posterior", "pantorrillas"] }, { name: "Brazos", muscles: ["b\xEDceps", "tr\xEDceps"] }, { name: "Piernas 2", muscles: ["posterior", "cu\xE1driceps", "pantorrillas"] }] : n === 4 ? [{ name: "Pecho y tr\xEDceps", muscles: ["pecho", "tr\xEDceps"] }, { name: "Espalda y b\xEDceps", muscles: ["espalda", "b\xEDceps"] }, { name: "Piernas", muscles: LEGS }, { name: "Hombros y core", muscles: ["hombros", "core"] }] : [{ name: "Pecho y tr\xEDceps", muscles: ["pecho", "tr\xEDceps", "hombros"] }, { name: "Espalda y b\xEDceps", muscles: ["espalda", "b\xEDceps", "core"] }, { name: "Piernas", muscles: LEGS }];
      return all.slice(0, Math.min(n, 6));
    }
    case "circuit":
      return Array.from({ length: n }, (_, i) => ({ name: `Circuito ${String.fromCharCode(65 + i % 2)}`, muscles: i % 2 ? ["espalda", "b\xEDceps", "posterior", "core", "hombros"] : ["pecho", "cu\xE1driceps", "tr\xEDceps", "core", "pantorrillas"] }));
    default: {
      const A = { name: "Full Body A", muscles: ["pecho", "espalda", "cu\xE1driceps", "hombros", "core"] };
      const B = { name: "Full Body B", muscles: ["pecho", "espalda", "posterior", "b\xEDceps", "tr\xEDceps", "pantorrillas"] };
      return Array.from({ length: Math.max(1, Math.min(n, 4)) }, (_, i) => i % 2 ? B : A).map((t, i) => ({ ...t, name: `Full Body ${String.fromCharCode(65 + i % 2)}${i > 1 ? " 2" : ""}` }));
    }
  }
}
var PATTERN = { 1: [2], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
function assignDays(tpls, p) {
  let days = [...PATTERN[tpls.length] ?? PATTERN[3]];
  const blocked = new Set(p.heavyEventDays);
  days = days.map((d) => {
    if (!blocked.has(d)) return d;
    for (let k = 1; k < 7; k++) for (const c of [d - k, d + k]) {
      const cc = (c + 7) % 7;
      if (!days.includes(cc) && !blocked.has(cc)) return cc;
    }
    return d;
  }).sort((a, b) => a - b);
  for (let i = 0; i < tpls.length; i++) {
    if (tpls[i].muscles.includes("cu\xE1driceps") && blocked.has((days[i] + 1) % 7)) {
      const j = tpls.findIndex((t) => !t.muscles.includes("cu\xE1driceps"));
      if (j >= 0) [tpls[i], tpls[j]] = [tpls[j], tpls[i]];
    }
  }
  return days;
}
function isAvailable(e, p) {
  return e.equip.some((q) => p.avail.has(q));
}
function candidates(muscle, p, level, opts = {}) {
  const avoid = [...p.avoid, ...opts.avoid ?? []];
  return EXERCISES.filter((e) => e.primary === muscle && isAvailable(e, p) && LEVELS.indexOf(e.minLevel) <= LEVELS.indexOf(level) && !avoid.some((w) => e.name.toLowerCase().includes(w)) && (opts.ignoreInjury || !e.stress.some((j) => p.joints.includes(j))) && (!opts.calis || e.equip.includes("peso-corporal") || e.equip.includes("dominadas") || e.equip.includes("trx")));
}
var COMPOUND = /sentadilla|empuje|tracción|bisagra|extensión de cadera/;
function generateRoutine(a, safety, opts = {}) {
  const p = buildProfile(a, safety);
  const ranking = scoreSystems(p, a);
  const chosen = SYSTEMS.find((s) => s.id === (opts.systemId ?? ranking[0].id)) ?? SYSTEMS[0];
  const setsPerMuscle = clamp(p.setsPerMuscle + (opts.setsDelta ?? 0), 6, 20);
  const intensity = intensityFor(p.level, p.semaforo);
  const tpls = templates(chosen.base, clamp(p.days, 1, 7), chosen.base === "torsopierna");
  const days = assignDays(tpls, p);
  const freq = {};
  tpls.forEach((t) => t.muscles.forEach((m) => freq[m] = (freq[m] ?? 0) + 1));
  const maxEx = p.minutes <= 45 ? 5 : p.minutes <= 60 ? 6 : p.minutes <= 90 ? 8 : 10;
  const substitutions = [];
  const lastUsed = {};
  const espMuscle = chosen.esp ? pickPriority(a) : void 0;
  const sessions = tpls.map((t, si) => {
    const exs = [];
    for (const m of t.muscles) {
      let weekly = setsPerMuscle * (m === "core" || m === "pantorrillas" ? 0.5 : 1);
      if (espMuscle && m === espMuscle) weekly *= 1.25;
      if (chosen.concurrent) weekly *= 0.85;
      let perSession = Math.max(2, Math.round(weekly / (freq[m] ?? 1)));
      const pool = candidates(m, p, p.level, { avoid: opts.avoid, calis: chosen.calis });
      const full = candidates(m, p, p.level, { ignoreInjury: true, avoid: opts.avoid, calis: chosen.calis });
      for (const blocked of full.filter((e) => !pool.includes(e)).slice(0, 1)) {
        const alt = pool[0];
        const msg = alt ? `${blocked.name} \u2192 ${alt.name} (restricci\xF3n: ${blocked.stress.filter((j) => p.joints.includes(j)).join(", ")})` : `${blocked.name} omitido (restricci\xF3n: ${blocked.stress.filter((j) => p.joints.includes(j)).join(", ")})`;
        if (!substitutions.includes(msg)) substitutions.push(msg);
      }
      if (!pool.length) {
        substitutions.push(`Sin ejercicio compatible para ${m} con tu equipo/restricciones: revisar manualmente.`);
        continue;
      }
      const nEx = Math.min(3, Math.max(1, Math.ceil(perSession / 3)), pool.length);
      const prev = lastUsed[m] ?? [];
      const lvl = LEVELS.indexOf(p.level);
      const rank = (e) => Math.abs(LEVELS.indexOf(e.minLevel) - lvl);
      const ordered = [...pool].sort((x, y) => Number(prev.includes(x.id)) - Number(prev.includes(y.id)) || rank(x) - rank(y));
      const pick = [];
      for (const e of ordered) if (pick.length < nEx && !pick.some((q) => q.pattern === e.pattern)) pick.push(e);
      for (const e of ordered) if (pick.length < nEx && !pick.includes(e)) pick.push(e);
      lastUsed[m] = pick.map((e) => e.id);
      pick.forEach((e, i) => {
        const sets = clamp(Math.round(perSession / pick.length) + (i === 0 && perSession % pick.length ? 1 : 0), 2, 5);
        exs.push(plan(e, sets, p, intensity, chosen, i === 0));
      });
    }
    exs.sort((x, y) => Number(COMPOUND.test(exOf(y.exerciseId).pattern)) - Number(COMPOUND.test(exOf(x.exerciseId).pattern)));
    const trimmed = exs.slice(0, maxEx);
    const joints = p.joints.length ? ` Movilidad espec\xEDfica de ${p.joints.join(", ")}.` : "";
    return {
      name: t.name,
      day: days[si],
      muscles: t.muscles,
      warmup: `5 min de cardio suave + movilidad din\xE1mica.${joints} 2 series de aproximaci\xF3n en el primer ejercicio.`,
      exercises: trimmed,
      cardio: cardioFor(p, si)
    };
  });
  sessions.sort((x, y) => x.day - y.day);
  const seen = {};
  const totals = {};
  const stem = (n) => n.replace(/ \d+$/, "");
  sessions.forEach((x) => totals[stem(x.name)] = (totals[stem(x.name)] ?? 0) + 1);
  sessions.forEach((x) => {
    const k = stem(x.name);
    seen[k] = (seen[k] ?? 0) + 1;
    if (totals[k] > 1) x.name = `${k} ${seen[k]}`;
    else x.name = k;
  });
  const progression = chosen.strength ? "Progresi\xF3n lineal por carga: cuando completes todas las series en el rango alto con la intensidad objetivo, sube 2\u20135% la carga." : "Doble progresi\xF3n: sube repeticiones dentro del rango; al completar el rango alto en todas las series con el RIR objetivo, sube 2\u20135% la carga." + (p.maxDumbbell ? ` Tu carga m\xE1xima por mancuerna es ${p.maxDumbbell} kg: al alcanzarla, progresa con repeticiones, tempo o series.` : "");
  const today = /* @__PURE__ */ new Date();
  const review = new Date(today.getTime() + (opts.reviewDays ?? 28) * 864e5);
  return {
    id: `r_${Math.random().toString(36).slice(2, 9)}`,
    name: `${GOAL_LABEL[p.goal]} \xB7 ${chosen.name}`,
    goal: p.goal,
    systemId: chosen.id,
    systemName: chosen.name,
    level: p.level,
    intensity: intensity.text,
    setsPerMuscle,
    sessions,
    ranking,
    substitutions,
    status: "borrador",
    version: opts.version ?? 1,
    createdAt: today.toISOString(),
    reviewDate: review.toISOString(),
    progression
  };
}
var byId = new Map(EXERCISES.map((e) => [e.id, e]));
var exOf = (id) => byId.get(id);
function pickPriority(a) {
  const t = `${a.evento ?? ""} ${a.funciono ?? ""}`.toLowerCase();
  return ["pecho", "espalda", "hombros", "b\xEDceps", "tr\xEDceps", "cu\xE1driceps", "posterior"].find((m) => t.includes(m)) ?? "hombros";
}
function plan(e, sets, p, intensity, s, first) {
  const compound = COMPOUND.test(e.pattern);
  let reps = "8\u201312";
  if (p.goal === "fuerza" || s.strength) reps = compound ? "3\u20136" : "8\u201312";
  else if (p.goal === "hipertrofia") reps = compound ? "6\u201310" : "10\u201315";
  else if (p.goal === "grasa" || p.goal === "recomposicion") reps = compound ? "8\u201312" : "12\u201315";
  else if (p.goal === "salud") reps = "10\u201315";
  if (e.primary === "core") reps = e.id === "plancha" ? "30\u201345 s" : "10\u201315";
  if (s.base === "circuit") reps = "12\u201315";
  const rir = clamp(intensity.rir - (compound ? 0 : p.level === "principiante" ? 1 : 1), 0, 4);
  const restSec = s.base === "circuit" ? 45 : (p.goal === "fuerza" || s.strength) && compound ? 150 : compound ? 120 : 75;
  return { exerciseId: e.id, sets, reps, rir, restSec, note: first && compound ? "Ejercicio principal del grupo" : void 0 };
}
function cardioFor(p, i) {
  if (p.goal === "grasa" && i % 2 === 0) return "15\u201320 min de cardio de intensidad baja a moderada al final de la sesi\xF3n.";
  if (p.goal === "recomposicion" && i % 2 === 0) return "10\u201315 min de cardio moderado al final de la sesi\xF3n.";
  if (p.goal === "salud") return "10 min de caminata o cardio suave al final.";
  return void 0;
}

// server/_lib.ts
import { createClient } from "@supabase/supabase-js";
var env = (name) => process.env[name];
function ok(r) {
  if (r.error) throw r.error;
  return r.data;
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

// server/submit-questionnaire.ts
async function handler(req, res) {
  const send = (code, body2) => {
    res.statusCode = code;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(body2));
  };
  if (req.method !== "POST") return send(405, { error: "M\xE9todo no permitido" });
  const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) return send(500, { error: "Falta configurar el servidor" });
  const db = createClient2(url, secret, { auth: { persistSession: false } });
  const token = String(req.headers.authorization ?? "").replace(/^Bearer /, "");
  const { data: auth } = await db.auth.getUser(token);
  const id = auth?.user?.id;
  if (!id) return send(401, { error: "Inicia sesi\xF3n de nuevo" });
  let body = req.body;
  if (body === void 0) {
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 1e5) return send(413, { error: "Demasiado grande" });
    }
    body = raw;
  }
  try {
    if (typeof body === "string") body = JSON.parse(body);
  } catch {
    return send(400, { error: "Datos no v\xE1lidos" });
  }
  const answers = body?.answers;
  if (!answers || typeof answers !== "object" || JSON.stringify(answers).length > 1e5) return send(400, { error: "Datos no v\xE1lidos" });
  try {
    const ok2 = (r) => {
      if (r.error) throw r.error;
      return r.data;
    };
    const profile = ok2(await db.from("profiles").select("account_status").eq("id", id).single());
    const consent = ok2(await db.from("consents").select("id").eq("client_id", id).eq("kind", "health_data").limit(1));
    if (profile.account_status !== "activo" || !consent.length) return send(403, { error: "Falta el consentimiento o la cuenta est\xE1 suspendida" });
    const safety = evaluateSafety(answers);
    const submission = ok2(await db.from("questionnaire_submissions").insert({ client_id: id, form_version: "v1", answers }).select("id").single());
    ok2(await db.from("safety_assessments").insert({
      client_id: id,
      submission_id: submission.id,
      light: safety.semaforo,
      rules_version: "provisional-1",
      reasons: { reasons: safety.reasons, restrictedJoints: safety.restrictedJoints, needsInfo: safety.needsInfo }
    }));
    await db.from("training_profiles").upsert({
      client_id: id,
      goal: answers.objetivo,
      days_per_week: Number(answers.dias),
      session_duration: answers.duracion,
      preferred_time: answers.horario ?? null,
      location: answers.lugar,
      updated_at: (/* @__PURE__ */ new Date()).toISOString()
    });
    const subs = ok2(await db.from("subscriptions").select("id").eq("client_id", id).in("status", ["active", "cancelled"]).gt("current_period_end", (/* @__PURE__ */ new Date()).toISOString()));
    if (safety.semaforo !== "rojo" && subs.length) {
      ok2(await db.rpc("save_draft", { client: id, r: generateRoutine(answers, safety) }));
    }
    ok2(await db.from("audit_log").insert({ actor_id: id, client_id: id, entity: "questionnaire", action: `Cuestionario enviado \xB7 sem\xE1foro ${safety.semaforo}` }));
    await email(await emailOf(db, "role", "admin"), "Cuestionario nuevo", "Un cliente envi\xF3 su cuestionario. Rev\xEDsalo en tu panel.");
    return send(200, { semaforo: safety.semaforo });
  } catch (e) {
    console.error("submit-questionnaire", e?.message);
    return send(500, { error: "No pudimos guardar tu cuestionario" });
  }
}
export {
  handler as default
};

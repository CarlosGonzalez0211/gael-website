import type { Localized } from '../../i18n/LanguageContext'

export type DomainId = 'strength' | 'nutrition' | 'injuries'

export type KnowledgeTopic = {
  title: string
  /** One-line summary, always visible. */
  summary: string
  /** Exactly two short paragraphs. */
  paragraphs: [string, string]
  /** Body of the "How I apply it with you" callout. */
  apply: string
  /** 3 key points. */
  points: string[]
}

export type KnowledgeStat = {
  value: string
  /** Optional unit shown next to the value (empty string = none). */
  unit: string
  label: string
}

export type KnowledgeDomain = {
  id: DomainId
  /** Index prefix for topics, e.g. "A" -> A.01 (A/B/C match the Pillars areas) */
  prefix: string
  /** Full tab label. */
  tab: string
  /** Short tab label, used below the sm breakpoint. */
  tabShort: string
  title: string
  intro: string
  stats: KnowledgeStat[]
  topics: KnowledgeTopic[]
}

export type KnowledgeContent = {
  eyebrow: string
  title: string
  lede: string
  tablistLabel: string
  quickRefs: string
  guideNote: string
  topicsLabel: string
  applyLabel: string
  pointsLabel: string
  disclaimerTitle: string
  disclaimer: string
  ctaLabel: string
  domains: KnowledgeDomain[]
}

export const knowledgeContent: Localized<KnowledgeContent> = {
  es: {
    eyebrow: 'Conocimiento',
    title: 'Lo que sé, explicado con claridad.',
    lede: 'Estos son los fundamentos, basados en evidencia, que aplico con cada cliente. Para que entiendas el porqué detrás de cada parte de tu plan, no solo qué hacer.',
    tablistLabel: 'Áreas de conocimiento',
    quickRefs: 'Referencias rápidas',
    guideNote: 'Guías generales; tu plan se ajusta a ti.',
    topicsLabel: 'Temas',
    applyLabel: 'Cómo lo aplico contigo',
    pointsLabel: 'Ideas clave',
    disclaimerTitle: 'Contenido educativo',
    disclaimer:
      'Esta información es educativa y no sustituye un diagnóstico médico. Si tienes dolor, una lesión o una condición médica, consulta a tu médico o fisioterapeuta; yo trabajo en coordinación con ellos. En nutrición ofrezco guía y hábitos, no terapia dietética clínica: eso le corresponde a un nutriólogo.',
    ctaLabel: 'Elige el plan que se ajusta a ti',
    domains: [
      {
        id: 'strength',
        prefix: 'A',
        tab: 'Entrenamiento y fuerza',
        tabShort: 'Fuerza',
        title: 'Entrenamiento y fuerza',
        intro:
          'La fuerza y el músculo se construyen con estímulo, descanso y paciencia. Estos son los principios que sigo para que cada sesión tenga un propósito y tu cuerpo responda sin lesionarse.',
        stats: [
          { value: '10–20', unit: 'series/semana', label: 'por grupo muscular para ganar músculo' },
          { value: 'RIR 1–3', unit: '', label: 'repeticiones en reserva al terminar una serie' },
          { value: '48–72 h', unit: '', label: 'de recuperación entre sesiones fuertes del mismo músculo' },
        ],
        topics: [
          {
            title: 'Sobrecarga progresiva',
            summary: 'Pedirle al cuerpo un poco más que la vez anterior.',
            paragraphs: [
              'Un músculo solo se adapta cuando el estímulo supera lo que ya tolera. Pero progresar no siempre significa más peso: puede ser una repetición extra, una serie más, mejor control del movimiento o menos descanso entre series.',
              'Lo importante es que el avance sea gradual y medible. Si anotas tus entrenamientos, ves el progreso real y detectas a tiempo cuándo te estancas, en lugar de adivinar.',
            ],
            apply:
              'Registro cada sesión contigo y fijamos una meta pequeña para la siguiente: normalmente una repetición más o un aumento de carga modesto, solo si la técnica se mantiene limpia.',
            points: [
              'Cambia una variable a la vez: carga, repeticiones o series.',
              'La técnica estable va antes que el peso.',
              'Anotar lo que haces es parte del entrenamiento.',
            ],
          },
          {
            title: 'Hipertrofia vs. fuerza',
            summary: 'Mismo músculo, distinto objetivo: cambia cómo lo estimulas.',
            paragraphs: [
              'Para fuerza máxima se trabaja con cargas altas (alrededor de 1 a 6 repeticiones) y descansos largos, de 2 a 5 minutos. Para hipertrofia, es decir, crecimiento muscular, funcionan rangos más amplios, de 6 a 20 repeticiones, siempre que las series terminen cerca del fallo.',
              'RIR significa repeticiones en reserva: cuántas te quedarían antes de no poder más. Terminar entre RIR 1 y 3 da buen estímulo sin acumular fatiga de más. Además, ambos objetivos se solapan: entrenar fuerza también hace crecer músculo, y viceversa.',
            ],
            apply:
              'Defino tu rango de repeticiones y tu RIR objetivo según tu meta, tu experiencia y cómo responden tus articulaciones, y los reviso por bloques.',
            points: [
              'Fuerza: cargas altas, pocas repeticiones, descansos largos.',
              'Hipertrofia: volumen suficiente y series cerca del fallo.',
              'RIR 1–3 como zona de trabajo habitual.',
            ],
          },
          {
            title: 'Técnica y patrones de movimiento',
            summary: 'Cinco patrones cubren casi todo lo que haces en el gimnasio y en la vida diaria.',
            paragraphs: [
              'Sentadilla, bisagra de cadera (como el peso muerto rumano), empuje, jalón y acarreo (caminar cargando peso). Dominar estos patrones con peso moderado te prepara para casi cualquier ejercicio y también para cargar las compras o una maleta sin pensarlo.',
              'La buena técnica no es una postura única y rígida: es controlar el movimiento, dentro de un rango cómodo y respetando tu propia anatomía. Primero aprendes el patrón y después subes la carga.',
            ],
            apply:
              'Empiezo por ver cómo te mueves y te enseño cada patrón con indicaciones claras. Revisamos tu técnica en persona o en video, según tu plan, y subimos la carga solo cuando se ve sólida.',
            points: [
              'Aprende el patrón antes de añadir peso.',
              'Cada cuerpo tiene su propia versión del movimiento.',
              'Si un ejercicio duele, lo ajustamos o lo sustituimos.',
            ],
          },
          {
            title: 'Periodización y descargas',
            summary: 'Entrenar bien incluye saber cuándo bajar la intensidad.',
            paragraphs: [
              'Periodizar es organizar el entrenamiento en bloques con un propósito: acumular volumen, intensificar, consolidar. Así no repites siempre lo mismo y le das tiempo al cuerpo para asimilar el trabajo.',
              'Una descarga (deload) es una semana más ligera, por lo general con 30 a 50 % menos volumen o carga. Se suele programar cada 4 a 8 semanas, o antes si la fatiga se acumula. No es tiempo perdido: ayuda a consolidar lo que ya ganaste.',
            ],
            apply:
              'Planeo tu mes en bloques y decido las descargas según cómo respondes, no solo según el calendario.',
            points: [
              'Bloques de 4 a 8 semanas con un objetivo claro.',
              'Descarga: menos volumen, misma técnica.',
              'Dormir mal o un dolor que no cede pueden adelantarla.',
            ],
          },
          {
            title: 'Recuperación: sueño, estrés y frecuencia',
            summary: 'Mejoras mientras descansas, no solo mientras entrenas.',
            paragraphs: [
              'Dormir de 7 a 9 horas favorece la recuperación, el rendimiento y el control del apetito. El estrés del trabajo y de la vida personal también cuenta: tu cuerpo suma todas las cargas, no solo las del gimnasio.',
              'Un músculo suele necesitar entre 48 y 72 horas antes de entrenarse fuerte otra vez, aunque depende del volumen y de tu nivel. Por eso, trabajar cada grupo muscular al menos dos veces por semana funciona bien para la mayoría.',
            ],
            apply:
              'En cada revisión te pregunto por tu sueño y tu estrés, y ajusto la carga de la semana en consecuencia, sin culpas.',
            points: [
              '7–9 horas de sueño como meta.',
              'Cada grupo muscular, al menos dos veces por semana.',
              'Un día sin energía puede ser simplemente una sesión más ligera.',
            ],
          },
          {
            title: 'Cardio y zona 2',
            summary: 'Un corazón entrenado mejora todo lo demás.',
            paragraphs: [
              'La zona 2 es un esfuerzo moderado en el que aún puedes hablar en frases cortas: caminar rápido, pedalear o nadar suave. Desarrolla la base aeróbica, mejora tu capacidad de recuperación y es una herramienta sólida de salud cardiovascular.',
              'La OMS recomienda entre 150 y 300 minutos semanales de actividad aeróbica moderada, además de fuerza al menos dos días. Los intervalos intensos suman, en dosis menores y siempre que tu salud lo permita.',
            ],
            apply:
              'Integro dos o tres bloques de cardio de 20 a 40 minutos según tu agenda y tu meta, y dejo los intervalos para cuando ya tengas buena base.',
            points: [
              'Zona 2: puedes hablar, pero no cantar.',
              '150–300 min semanales de actividad moderada (OMS).',
              'Con una condición cardiaca, consulta antes a tu médico.',
            ],
          },
        ],
      },
      {
        id: 'nutrition',
        prefix: 'B',
        tab: 'Nutrición',
        tabShort: 'Nutrición',
        title: 'Nutrición',
        intro:
          'Comer bien no requiere una dieta extrema. Te doy guía clara y hábitos sostenibles que apoyan tu entrenamiento, sin sustituir a un nutriólogo cuando existe una condición médica.',
        stats: [
          { value: '1.6–2.2', unit: 'g/kg/día', label: 'de proteína si entrenas fuerza' },
          { value: '~35', unit: 'ml/kg/día', label: 'de líquidos como punto de partida' },
          { value: '≥ 400', unit: 'g/día', label: 'de frutas y verduras (referencia de la OMS)' },
        ],
        topics: [
          {
            title: 'Balance energético y composición corporal',
            summary: 'Peso, grasa y músculo responden a cuánta energía comes y a cómo entrenas.',
            paragraphs: [
              'Para bajar grasa necesitas un déficit calórico ligero y sostenido; para ganar músculo, un pequeño superávit con entrenamiento de fuerza. Déficits moderados, de alrededor de 10 a 20 % bajo tu mantenimiento, suelen conservar mejor el músculo y son más fáciles de mantener.',
              'El peso en la báscula sube y baja por agua, sodio y digestión. Por eso conviene mirar la tendencia de varias semanas, junto con medidas, fotos y tu rendimiento en el gimnasio.',
            ],
            apply:
              'Calculo una estimación inicial de tus requerimientos y la ajusto con tus datos reales cada 2 a 4 semanas. Es guía de hábitos, no una dieta clínica.',
            points: [
              'Un déficit o superávit modesto funciona mejor que uno extremo.',
              'Mira tendencias, no un solo día.',
              'La fuerza protege el músculo mientras bajas grasa.',
            ],
          },
          {
            title: 'Proteína: cuánta y cuándo',
            summary: 'La pieza que más pesa para conservar y construir músculo.',
            paragraphs: [
              'Si entrenas fuerza, entre 1.6 y 2.2 g por kilo de peso al día apoya el crecimiento y la recuperación; en un déficit calórico, la parte alta del rango ayuda a conservar músculo. Para una persona de 70 kg son aproximadamente 110 a 155 g diarios.',
              'Repartirla en 3 o 4 comidas, con unos 25 a 40 g en cada una, es práctico y suficiente. El horario exacto importa mucho menos que el total del día.',
            ],
            apply:
              'Convierto tu meta en platillos de todos los días: huevo, pollo, pescado, frijoles, queso panela, yogur. Sin recetas imposibles.',
            points: [
              '1.6–2.2 g/kg/día con entrenamiento de fuerza.',
              'Proteína en 3 o 4 comidas del día.',
              'Con enfermedad renal, consulta antes a tu médico.',
            ],
          },
          {
            title: 'Carbohidratos y grasas para el rendimiento',
            summary: 'Energía para entrenar y grasas para que todo funcione bien.',
            paragraphs: [
              'Los carbohidratos son el combustible preferido del esfuerzo intenso. De 3 a 5 g por kilo al día cubren a la mayoría de quienes entrenan con regularidad, y más si tus sesiones son largas. Prioriza fuentes con fibra: avena, frijoles, tortilla de maíz, fruta.',
              'Las grasas, alrededor de 20 a 35 % de tus calorías, participan en la producción de hormonas y en la absorción de vitaminas. Aguacate, nueces, aceite de oliva y pescado son buenas fuentes. Ninguna es el enemigo: importan la cantidad total y la calidad.',
            ],
            apply:
              'Concentro los carbohidratos antes y después de entrenar y respeto lo que de verdad comes: la tortilla, el frijol y el arroz pueden quedarse.',
            points: [
              'Carbohidratos: 3–5 g/kg/día como punto de partida.',
              'Grasas: 20–35 % de las calorías.',
              'Fibra: entre 25 y 35 g al día.',
            ],
          },
          {
            title: 'Hidratación y electrolitos',
            summary: 'Beber lo suficiente, sin obsesionarte.',
            paragraphs: [
              'Una referencia general son unos 35 ml por kilo al día entre agua y otras bebidas; la comida también aporta una parte. Se ajusta con el calor, la altura y cuánto sudas. El color de la orina, amarillo claro, es una guía sencilla.',
              'En sesiones de menos de 60 a 90 minutos, el agua suele bastar. En esfuerzos largos, con calor o mucho sudor, el sodio y otros electrolitos pueden ayudar.',
            ],
            apply:
              'Te propongo una meta de agua repartida en los momentos del día y la ajustamos si entrenas con calor o sudas bastante.',
            points: [
              '~35 ml/kg/día como punto de partida.',
              'Orina amarillo claro: buena señal.',
              'Con hipertensión o enfermedad renal o cardiaca, consulta a tu médico antes de ajustar líquidos o sodio.',
            ],
          },
          {
            title: 'Suplementos con evidencia',
            summary: 'Pocos tienen respaldo sólido; casi todo lo demás es mercadotecnia.',
            paragraphs: [
              'La creatina monohidratada es de lo más estudiado: de 3 a 5 g al día mejoran fuerza y masa muscular, con buen perfil de seguridad en adultos sanos. La cafeína (3 a 6 mg/kg, unos 60 minutos antes) mejora el rendimiento. La proteína en polvo es solo comodidad. La vitamina D sirve cuando hay una deficiencia confirmada por análisis.',
              'Desconfía de quemadores de grasa, productos «detox», mezclas propietarias y promesas rápidas: casi siempre prometen más de lo que demuestran. Cuando puedas, elige productos con certificación de un tercero independiente.',
            ],
            apply:
              'Te digo qué vale la pena y qué no en tu caso. Si estás embarazada, tomas medicamentos o tienes una condición médica, esa decisión es de tu médico o nutriólogo.',
            points: [
              'Creatina monohidratada: 3–5 g al día.',
              'Cafeína: útil, con moderación y no tarde.',
              'Escepticismo con quemadores y «detox».',
            ],
          },
          {
            title: 'Hábitos y adherencia',
            summary: 'El plan que sí puedes sostener le gana al plan perfecto.',
            paragraphs: [
              'Los resultados vienen de lo que repites durante meses, no de dos semanas impecables. Un enfoque flexible, con comidas sencillas la mayor parte del tiempo y espacio para los tacos con amigos y los cumpleaños, se sostiene mejor que uno rígido.',
              'Empieza con uno o dos cambios: más proteína en el desayuno, una verdura en la comida, dormir un poco mejor. Cuando ya son automáticos, sumas el siguiente.',
            ],
            apply:
              'Construimos hábitos pequeños semana a semana y los revisamos juntos. Si hay diabetes, hipertensión, un trastorno de la conducta alimentaria u otra condición médica, te canalizo con un nutriólogo: eso rebasa mi alcance.',
            points: [
              'Cambios pequeños y concretos.',
              'Flexible no significa descuidado.',
              'Condición médica: acude con un nutriólogo.',
            ],
          },
        ],
      },
      {
        id: 'injuries',
        prefix: 'C',
        tab: 'Lesiones',
        tabShort: 'Lesiones',
        title: 'Lesiones',
        intro:
          'Prevenir y readaptar es el centro de mi trabajo. Trabajo en coordinación con tu médico o fisioterapeuta: ellos diagnostican y tratan; yo te ayudo a volver a entrenar con seguridad y confianza.',
        stats: [
          { value: '≤ 3/10', unit: '', label: 'de dolor tolerable al ejercitarte en readaptación, sin aumento al día siguiente' },
          { value: '~10 %', unit: 'semanal', label: 'como tope práctico al subir la carga' },
          { value: '8–12 min', unit: '', label: 'de calentamiento antes de la parte fuerte' },
        ],
        topics: [
          {
            title: 'Prevención: calentamiento, movilidad y control de carga',
            summary: 'Muchas molestias se pueden prevenir con preparación y progresión.',
            paragraphs: [
              'Un calentamiento de 8 a 12 minutos eleva la temperatura, activa los músculos que vas a usar y te prepara con series ligeras del primer ejercicio. Los estiramientos estáticos largos antes de entrenar no son necesarios para prevenir lesiones.',
              'Muchas lesiones por sobreuso aparecen cuando la carga sube de golpe. Una regla práctica es no aumentar más de 10 % por semana el volumen o la distancia; es una referencia, no una ley. Y entrenar fuerza es de las mejores medidas preventivas.',
            ],
            apply:
              'Diseño tu calentamiento según tus zonas sensibles, incluyo movilidad y fuerza específica, y vigilo cómo progresa tu carga de una semana a otra.',
            points: [
              'Calentamiento de 8–12 minutos.',
              'Sube la carga de forma gradual (~10 % semanal como referencia).',
              'Fuerza y movilidad se complementan.',
            ],
          },
          {
            title: 'Rodilla: dolor patelofemoral y LCA',
            summary: 'Fortalecer cadera y muslo suele ser parte de la respuesta.',
            paragraphs: [
              'El dolor patelofemoral, alrededor o detrás de la rótula, es de los más frecuentes en personas activas. La evidencia respalda fortalecer cuádriceps y glúteos y ajustar la carga (profundidad, volumen, impacto) mientras el dolor se calma. El reposo total rara vez es la solución.',
              'Tras una cirugía de ligamento cruzado anterior (LCA), la readaptación sigue fases que definen tu cirujano y tu fisioterapeuta, con criterios de fuerza y control, no solo de tiempo. Yo empiezo cuando ellos dan luz verde, y en coordinación con ellos.',
            ],
            apply:
              'Respeto los límites que tu fisioterapeuta indique y progreso ejercicios como sentadilla a caja, prensa o puentes de glúteo, con dolor dentro de un rango aceptable.',
            points: [
              'Fuerza de cuádriceps, glúteos y pantorrilla.',
              'Ajustar rango y volumen antes que dejar de moverte.',
              'Después de una cirugía, siempre con tu equipo médico.',
            ],
          },
          {
            title: 'Hombro: manguito rotador y estabilidad escapular',
            summary: 'Un hombro estable necesita manguito fuerte y escápula que se mueva bien.',
            paragraphs: [
              'El manguito rotador son cuatro músculos que mantienen la cabeza del húmero centrada en la articulación. Junto con los estabilizadores de la escápula, permiten elevar el brazo con control. Muchas molestias de hombro por sobreuso mejoran con carga progresiva, no evitando el movimiento.',
              'Rotaciones externas con banda, remos y presses con un agarre y un rango que no provoquen dolor son buenas opciones. Equilibrar el trabajo de empuje y de jalón también protege el hombro.',
            ],
            apply:
              'Reviso tu movilidad y tu control escapular, y adapto agarres, ángulos y ejercicios para que entrenes pecho y espalda sin irritar tu hombro.',
            points: [
              'Manguito y escápula se entrenan juntos.',
              'Balance entre empuje y jalón.',
              'Dolor con hormigueo o debilidad en el brazo: valoración médica.',
            ],
          },
          {
            title: 'Espalda baja: el movimiento como aliado',
            summary: 'En la mayoría de los casos, moverte es parte de la recuperación.',
            paragraphs: [
              'El dolor lumbar inespecífico es muy común y, en la gran mayoría de los casos, mejora con el tiempo. Las guías actuales recomiendan mantenerte activo, con caminatas y ejercicio gradual, y evitar el reposo prolongado en cama.',
              'Pensar que la espalda es frágil puede llevarte a evitar el movimiento por miedo, y eso alarga la molestia. Una espalda sana tolera la carga y se fortalece con ella: bisagra de cadera, trabajo de core, caminatas y levantar peso de forma progresiva.',
            ],
            apply:
              'Empezamos con movimientos que toleras, sin buscar el dolor, y subimos poco a poco. Si hay señales de alerta (ver el último tema), primero te valora un médico.',
            points: [
              'Mantente activo: caminar suele ayudar.',
              'Una espalda sana se adapta a la carga.',
              'Dolor con señales de alerta: médico primero.',
            ],
          },
          {
            title: 'Readaptación: del alta médica al rendimiento',
            summary: 'Del alta al gimnasio, por etapas y con criterios claros.',
            paragraphs: [
              'Después del alta, el cuerpo no está listo de forma automática para tu rutina de antes. La readaptación recupera movilidad, fuerza y confianza por etapas: movilidad y tolerancia al movimiento, fuerza básica, carga específica y, por último, regreso a plena intensidad.',
              'Se avanza por criterios (dolor, rango de movimiento, fuerza comparada con el otro lado, control del movimiento) y no solo por semanas. Un dolor leve que no aumenta al día siguiente suele ser aceptable; si se agrava, damos un paso atrás.',
            ],
            apply:
              'Trabajo en coordinación con tu médico o fisioterapeuta y compartimos objetivos y avances, para que cada etapa tenga una razón clara.',
            points: [
              'Etapas: movilidad, fuerza, carga específica, regreso.',
              'Dolor ≤ 3/10 y sin aumento al día siguiente.',
              'Se avanza por criterios, no por calendario.',
            ],
          },
          {
            title: 'Señales de alerta: cuándo acudir con un médico',
            summary: 'Cuándo dejar de entrenar y pedir valoración médica.',
            paragraphs: [
              'Algunos síntomas no se resuelven con ejercicio y requieren valoración médica pronto: dolor intenso por la noche o en reposo que no cede, entumecimiento u hormigueo, pérdida de fuerza, inflamación súbita, dolor después de un golpe o caída, y fiebre o malestar general junto con el dolor, además de pérdida de peso sin explicación o antecedentes de cáncer.',
              'Busca atención de urgencia si hay dolor de pecho, falta de aire, mareo intenso o desmayo durante el esfuerzo. En la espalda, la pérdida del control de la vejiga o del intestino, o el adormecimiento en la zona genital o entre las piernas, también son urgencia. En México, llama al 911.',
            ],
            apply:
              'Si aparece alguna de estas señales, detenemos la sesión, te lo digo con claridad y te recomiendo acudir con tu médico. Tu seguridad va primero.',
            points: [
              'Dolor intenso de noche o en reposo.',
              'Hormigueo, entumecimiento o pérdida de fuerza.',
              'Dolor de pecho o falta de aire: urgencias.',
            ],
          },
        ],
      },
    ],
  },
  en: {
    eyebrow: 'Knowledge',
    title: 'What I know, explained clearly.',
    lede: 'These are the evidence-based fundamentals I apply with every client, so you understand the why behind each part of your plan, not just what to do.',
    tablistLabel: 'Knowledge areas',
    quickRefs: 'Quick references',
    guideNote: 'General guidelines; your plan is adjusted to you.',
    topicsLabel: 'Topics',
    applyLabel: 'How I apply it with you',
    pointsLabel: 'Key points',
    disclaimerTitle: 'Educational content',
    disclaimer:
      'This information is educational and doesn’t replace a medical diagnosis. If you have pain, an injury or a medical condition, see your physician or physiotherapist; I work in coordination with them. For nutrition I offer guidance and habits, not clinical diet therapy: that’s a registered dietitian’s role.',
    ctaLabel: 'Choose the plan that fits you',
    domains: [
      {
        id: 'strength',
        prefix: 'A',
        tab: 'Training & strength',
        tabShort: 'Strength',
        title: 'Training & strength',
        intro:
          'Strength and muscle are built from stimulus, rest and patience. These are the principles I follow so every session has a purpose and your body responds without getting hurt.',
        stats: [
          { value: '10–20', unit: 'sets/week', label: 'per muscle group to build muscle' },
          { value: 'RIR 1–3', unit: '', label: 'reps in reserve at the end of a set' },
          { value: '48–72 h', unit: '', label: 'of recovery between hard sessions for the same muscle' },
        ],
        topics: [
          {
            title: 'Progressive overload',
            summary: 'Asking a little more of your body than last time.',
            paragraphs: [
              'A muscle only adapts when the stimulus exceeds what it already tolerates. But progress doesn’t always mean more weight: it can be an extra rep, one more set, better control of the movement, or shorter rest between sets.',
              'What matters is that progress is gradual and measurable. If you log your workouts, you see real progress and notice early when you stall, instead of guessing.',
            ],
            apply:
              'I log every session with you and we set one small goal for the next: usually one more rep or a modest load increase, only if your technique stays clean.',
            points: [
              'Change one variable at a time: load, reps or sets.',
              'Stable technique comes before weight.',
              'Writing down what you do is part of the training.',
            ],
          },
          {
            title: 'Hypertrophy vs. strength',
            summary: 'Same muscle, different goal: how you stimulate it changes.',
            paragraphs: [
              'For maximal strength, you work with heavy loads (roughly 1 to 6 reps) and long rests of 2 to 5 minutes. For hypertrophy, meaning muscle growth, wider rep ranges work, from 6 to 20 reps, as long as sets finish close to failure.',
              'RIR stands for reps in reserve: how many reps you would have left before you couldn’t do another. Finishing at RIR 1 to 3 gives a good stimulus without piling up extra fatigue. The two goals also overlap: strength training builds muscle, and the other way around.',
            ],
            apply:
              'I set your rep range and target RIR based on your goal, experience and how your joints respond, and review them block by block.',
            points: [
              'Strength: heavy loads, few reps, long rests.',
              'Hypertrophy: enough volume and sets close to failure.',
              'RIR 1–3 as your usual working zone.',
            ],
          },
          {
            title: 'Technique and basic movement patterns',
            summary: 'Five patterns cover almost everything you do in the gym and in daily life.',
            paragraphs: [
              'Squat, hip hinge (like the Romanian deadlift), push, pull and carry. Mastering these patterns with moderate weight prepares you for almost any exercise, and for carrying groceries or a suitcase without a second thought.',
              'Good technique isn’t one rigid posture: it’s controlling the movement within a comfortable range and respecting your own anatomy. You learn the pattern first, then you add load.',
            ],
            apply:
              'I start by looking at how you move and teach each pattern with clear cues. We review your technique in person or on video, depending on your plan, and add load only when it looks solid.',
            points: [
              'Learn the pattern before adding weight.',
              'Every body has its own version of the movement.',
              'If an exercise hurts, we adjust it or swap it.',
            ],
          },
          {
            title: 'Periodization and deloads',
            summary: 'Training well includes knowing when to ease off.',
            paragraphs: [
              'Periodizing means organizing training into blocks with a purpose: building volume, intensifying, consolidating. That way you don’t repeat the same thing forever and your body has time to absorb the work.',
              'A deload is a lighter week, usually with 30 to 50% less volume or load. It’s typically programmed every 4 to 8 weeks, or sooner if fatigue builds up. It isn’t wasted time: it helps consolidate what you already gained.',
            ],
            apply:
              'I plan your month in blocks and decide on deloads based on how you respond, not just on the calendar.',
            points: [
              'Blocks of 4 to 8 weeks with a clear goal.',
              'Deload: less volume, same technique.',
              'Poor sleep or pain that won’t settle can bring one forward.',
            ],
          },
          {
            title: 'Recovery: sleep, stress and frequency',
            summary: 'You improve while you rest, not only while you train.',
            paragraphs: [
              'Sleeping 7 to 9 hours supports recovery, performance and appetite control. Stress from work and personal life counts too: your body adds up every load, not just the ones from the gym.',
              'A muscle usually needs 48 to 72 hours before it is trained hard again, though it depends on volume and your level. That is why training each muscle group at least twice a week works well for most people.',
            ],
            apply:
              'At each check-in I ask about your sleep and stress and adjust the week’s load accordingly, with no guilt attached.',
            points: [
              '7–9 hours of sleep as a target.',
              'Each muscle group at least twice a week.',
              'A low-energy day can simply be a lighter session.',
            ],
          },
          {
            title: 'Cardio and zone 2',
            summary: 'A trained heart improves everything else.',
            paragraphs: [
              'Zone 2 is a moderate effort where you can still speak in short sentences: brisk walking, cycling or easy swimming. It builds your aerobic base, improves your recovery capacity and is a solid tool for cardiovascular health.',
              'The WHO recommends 150 to 300 minutes of moderate aerobic activity per week, plus strength work at least two days. Hard intervals add value, in smaller doses and only when your health allows it.',
            ],
            apply:
              'I build in two or three cardio blocks of 20 to 40 minutes around your schedule and goal, and keep intervals for when you have a good base.',
            points: [
              'Zone 2: you can talk, but not sing.',
              '150–300 min/week of moderate activity (WHO).',
              'With a heart condition, check with your physician first.',
            ],
          },
        ],
      },
      {
        id: 'nutrition',
        prefix: 'B',
        tab: 'Nutrition',
        tabShort: 'Nutrition',
        title: 'Nutrition',
        intro:
          'Eating well doesn’t call for an extreme diet. I give you clear guidance and sustainable habits that support your training, without replacing a registered dietitian when there is a medical condition.',
        stats: [
          { value: '1.6–2.2', unit: 'g/kg/day', label: 'of protein if you strength train' },
          { value: '~35', unit: 'ml/kg/day', label: 'of fluids as a starting point' },
          { value: '≥ 400', unit: 'g/day', label: 'of fruit and vegetables (WHO reference)' },
        ],
        topics: [
          {
            title: 'Energy balance and body composition',
            summary: 'Weight, fat and muscle respond to how much energy you eat and how you train.',
            paragraphs: [
              'To lose fat you need a slight, sustained calorie deficit; to build muscle, a small surplus with strength training. Moderate deficits, around 10 to 20% below maintenance, tend to preserve muscle better and are easier to stick to.',
              'Scale weight moves up and down with water, sodium and digestion. That is why it helps to look at the trend over several weeks, alongside measurements, photos and your performance in the gym.',
            ],
            apply:
              'I calculate an initial estimate of your needs and adjust it with your real data every 2 to 4 weeks. It’s habit guidance, not a clinical diet.',
            points: [
              'A modest deficit or surplus beats an extreme one.',
              'Look at trends, not a single day.',
              'Strength training protects muscle while you lose fat.',
            ],
          },
          {
            title: 'Protein: how much and when',
            summary: 'The piece that matters most for keeping and building muscle.',
            paragraphs: [
              'If you strength train, 1.6 to 2.2 g per kilo of body weight per day supports growth and recovery; in a calorie deficit, the higher end helps preserve muscle. For a 70 kg person that’s roughly 110 to 155 g a day.',
              'Spreading it across 3 or 4 meals, with about 25 to 40 g each, is practical and enough. The exact timing matters much less than the daily total.',
            ],
            apply:
              'I turn your target into everyday meals: eggs, chicken, fish, beans, panela cheese, yogurt. No impossible recipes.',
            points: [
              '1.6–2.2 g/kg/day with strength training.',
              'Protein across 3 or 4 meals.',
              'With kidney disease, check with your physician first.',
            ],
          },
          {
            title: 'Carbs and fats for performance',
            summary: 'Energy to train, and fats so everything works well.',
            paragraphs: [
              'Carbohydrates are the preferred fuel for hard effort. 3 to 5 g per kilo per day covers most people who train regularly, and more if your sessions are long. Favor sources with fiber: oats, beans, corn tortillas, fruit.',
              'Fats, around 20 to 35% of your calories, support hormone production and vitamin absorption. Avocado, nuts, olive oil and fish are good sources. Neither is the enemy: total amount and quality are what matter.',
            ],
            apply:
              'I time more of your carbs around your workouts and respect what you actually eat: tortillas, beans and rice can stay.',
            points: [
              'Carbs: 3–5 g/kg/day as a starting point.',
              'Fats: 20–35% of calories.',
              'Fiber: 25 to 35 g a day.',
            ],
          },
          {
            title: 'Hydration and electrolytes',
            summary: 'Drink enough, without obsessing.',
            paragraphs: [
              'A general reference is about 35 ml per kilo per day from water and other drinks; food contributes some too. It shifts with heat, altitude and how much you sweat. Pale-yellow urine is a simple guide.',
              'For sessions under 60 to 90 minutes, water is usually enough. In long efforts, in heat or with heavy sweating, sodium and other electrolytes can help.',
            ],
            apply:
              'I suggest a water target spread across your day and we adjust it if you train in the heat or sweat a lot.',
            points: [
              '~35 ml/kg/day as a starting point.',
              'Pale-yellow urine is a good sign.',
              'With high blood pressure or kidney or heart disease, ask your physician before changing fluids or sodium.',
            ],
          },
          {
            title: 'Evidence-based supplements',
            summary: 'Few have solid backing; almost everything else is marketing.',
            paragraphs: [
              'Creatine monohydrate is among the most studied: 3 to 5 g a day improves strength and muscle mass, with a strong safety profile in healthy adults. Caffeine (3 to 6 mg/kg, about 60 minutes before) improves performance. Protein powder is just convenience. Vitamin D helps when a deficiency is confirmed by lab work.',
              'Be skeptical of fat burners, “detox” products, proprietary blends and quick-fix promises: they almost always claim more than they show. When you can, choose products with independent third-party certification.',
            ],
            apply:
              'I tell you what’s worth it and what isn’t in your case. If you’re pregnant, take medication or have a medical condition, that decision belongs to your physician or registered dietitian.',
            points: [
              'Creatine monohydrate: 3–5 g a day.',
              'Caffeine: useful, in moderation and not late in the day.',
              'Skepticism toward fat burners and “detox”.',
            ],
          },
          {
            title: 'Habits and adherence',
            summary: 'The plan you can sustain beats the perfect one.',
            paragraphs: [
              'Results come from what you repeat for months, not from two flawless weeks. A flexible approach, with simple meals most of the time and room for tacos with friends and birthdays, holds up better than a rigid one.',
              'Start with one or two changes: more protein at breakfast, a vegetable at lunch, slightly better sleep. Once they are automatic, add the next one.',
            ],
            apply:
              'We build small habits week by week and review them together. If there is diabetes, high blood pressure, an eating disorder or another medical condition, I refer you to a registered dietitian: that’s beyond my scope.',
            points: [
              'Small, specific changes.',
              'Flexible doesn’t mean careless.',
              'Medical condition: see a registered dietitian.',
            ],
          },
        ],
      },
      {
        id: 'injuries',
        prefix: 'C',
        tab: 'Injuries',
        tabShort: 'Injuries',
        title: 'Injuries',
        intro:
          'Prevention and return-to-training sit at the center of my work. I work in coordination with your physician or physiotherapist: they diagnose and treat; I help you get back to training safely and with confidence.',
        stats: [
          { value: '≤ 3/10', unit: '', label: 'tolerable pain while exercising during return to training, with no increase the next day' },
          { value: '~10%', unit: 'weekly', label: 'as a practical ceiling when increasing load' },
          { value: '8–12 min', unit: '', label: 'of warm-up before the hard work' },
        ],
        topics: [
          {
            title: 'Prevention: warm-up, mobility and load control',
            summary: 'Many aches and overuse injuries can be prevented with preparation and progression.',
            paragraphs: [
              'A warm-up of 8 to 12 minutes raises temperature, activates the muscles you’re about to use and preps you with light sets of your first exercise. Long static stretching before training isn’t necessary to prevent injuries.',
              'Many overuse injuries appear when load jumps suddenly. A practical rule is not to increase volume or distance by more than 10% per week; it’s a guideline, not a law. And strength training is one of the best preventive measures there is.',
            ],
            apply:
              'I design your warm-up around your sensitive areas, include mobility and specific strength work, and watch how your load progresses from one week to the next.',
            points: [
              'Warm up for 8–12 minutes.',
              'Raise load gradually (~10% per week as a guide).',
              'Strength and mobility work together.',
            ],
          },
          {
            title: 'Knee: patellofemoral pain and ACL',
            summary: 'Strengthening the hip and thigh is often part of the answer.',
            paragraphs: [
              'Patellofemoral pain, around or behind the kneecap, is among the most common in active people. Evidence supports strengthening the quadriceps and glutes and adjusting load (depth, volume, impact) while pain settles. Complete rest is rarely the answer.',
              'After anterior cruciate ligament (ACL) surgery, rehab follows phases set by your surgeon and physiotherapist, with strength and control criteria, not just time. I start when they give the green light, and in coordination with them.',
            ],
            apply:
              'I respect the limits your physiotherapist sets and progress exercises such as box squats, leg press or glute bridges, with pain kept in an acceptable range.',
            points: [
              'Strength in quads, glutes and calves.',
              'Adjust range and volume before you stop moving.',
              'After surgery, always with your medical team.',
            ],
          },
          {
            title: 'Shoulder: rotator cuff and scapular stability',
            summary: 'A stable shoulder needs a strong cuff and a scapula that moves well.',
            paragraphs: [
              'The rotator cuff is four muscles that keep the head of the humerus centered in the joint. Together with the scapular stabilizers, they let you raise your arm with control. Many overuse shoulder complaints improve with progressive loading, not with avoiding movement.',
              'Banded external rotations, rows and presses with a grip and range that don’t provoke pain are good options. Balancing pushing and pulling work also protects the shoulder.',
            ],
            apply:
              'I check your mobility and scapular control, then adapt grips, angles and exercises so you can train chest and back without irritating your shoulder.',
            points: [
              'Train the cuff and scapula together.',
              'Balance pushing and pulling.',
              'Pain with tingling or weakness in the arm: see a physician.',
            ],
          },
          {
            title: 'Low back: movement as an ally',
            summary: 'In most cases, moving is part of the recovery.',
            paragraphs: [
              'Non-specific low back pain is very common and, in the great majority of cases, improves with time. Current guidelines recommend staying active, with walking and gradual exercise, and avoiding prolonged bed rest.',
              'Believing your back is fragile can lead you to avoid movement out of fear, and that prolongs the discomfort. A healthy back tolerates load and gets stronger with it: hip hinges, core work, walking and progressive lifting.',
            ],
            apply:
              'We start with movements you tolerate, without chasing pain, and build up gradually. If there are red flags (see the last topic), you see a physician first.',
            points: [
              'Stay active: walking usually helps.',
              'A healthy back adapts to load.',
              'Pain with red flags: see a physician first.',
            ],
          },
          {
            title: 'Return to training: from medical discharge to performance',
            summary: 'From discharge to the gym, in stages with clear criteria.',
            paragraphs: [
              'After discharge, your body isn’t automatically ready for your old routine. Return to training rebuilds mobility, strength and confidence in stages: mobility and movement tolerance, basic strength, specific loading and, finally, return to full intensity.',
              'You move forward by criteria (pain, range of motion, strength compared with the other side, movement control), not just by weeks. Mild pain that doesn’t rise the next day is usually acceptable; if it flares up, we take a step back.',
            ],
            apply:
              'I work in coordination with your physician or physiotherapist and we share goals and progress, so each stage has a clear reason.',
            points: [
              'Stages: mobility, strength, specific load, return.',
              'Pain ≤ 3/10 and no increase the next day.',
              'Progress by criteria, not by the calendar.',
            ],
          },
          {
            title: 'Red flags: when to see a physician',
            summary: 'When to stop training and ask for a medical assessment.',
            paragraphs: [
              'Some symptoms don’t resolve with exercise and need medical assessment soon: intense pain at night or at rest that doesn’t ease, numbness or tingling, loss of strength, sudden swelling, pain after a blow or fall, and fever or feeling generally unwell along with the pain, plus unexplained weight loss or a history of cancer.',
              'Seek emergency care for chest pain, shortness of breath, severe dizziness or fainting during exertion. With back pain, loss of bladder or bowel control, or numbness in the groin or inner thighs, is also an emergency. In Mexico, call 911.',
            ],
            apply:
              'If any of these signs appear, we stop the session, I tell you clearly and recommend you see your physician. Your safety comes first.',
            points: [
              'Intense pain at night or at rest.',
              'Tingling, numbness or loss of strength.',
              'Chest pain or shortness of breath: emergency care.',
            ],
          },
        ],
      },
    ],
  },
}

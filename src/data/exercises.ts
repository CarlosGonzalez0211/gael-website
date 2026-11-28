import type { Exercise } from '../types'

export const MUSCLES = ['pecho', 'espalda', 'hombros', 'bíceps', 'tríceps', 'cuádriceps', 'posterior', 'pantorrillas', 'core'] as const
export const MUSCLE_LABEL: Record<string, string> = {
  pecho: 'Pecho', espalda: 'Espalda', hombros: 'Hombros', 'bíceps': 'Bíceps', 'tríceps': 'Tríceps',
  'cuádriceps': 'Cuádriceps', posterior: 'Isquios y glúteos', pantorrillas: 'Pantorrillas', core: 'Core',
}

export const EQUIPMENT_GROUPS: { title: string; items: { id: string; label: string }[] }[] = [
  { title: 'Peso libre', items: [
    { id: 'mancuernas', label: 'Mancuernas' }, { id: 'barra-olimpica', label: 'Barra olímpica' },
    { id: 'barra-recta', label: 'Barra recta' }, { id: 'discos', label: 'Discos' },
    { id: 'kettlebells', label: 'Kettlebells' }, { id: 'chaleco', label: 'Chaleco lastrado' },
    { id: 'lastres-tobillo', label: 'Lastres para tobillos' } ] },
  { title: 'Bandas y resistencia', items: [
    { id: 'bandas', label: 'Bandas elásticas' }, { id: 'bandas-tubulares', label: 'Bandas tubulares con agarres' },
    { id: 'mini-bands', label: 'Mini bands' } ] },
  { title: 'Estructuras', items: [
    { id: 'banco-ajustable', label: 'Banco ajustable' }, { id: 'banco-plano', label: 'Banco plano' },
    { id: 'rack', label: 'Rack / jaula' }, { id: 'dominadas', label: 'Barra para dominadas' },
    { id: 'paralelas', label: 'Paralelas' }, { id: 'trx', label: 'TRX / suspensión' } ] },
  { title: 'Poleas y máquinas', items: [
    { id: 'polea', label: 'Polea' }, { id: 'multi', label: 'Máquina multifuncional' },
    { id: 'prensa', label: 'Prensa' }, { id: 'ext-pierna', label: 'Extensión de piernas' },
    { id: 'curl-femoral', label: 'Curl femoral' } ] },
  { title: 'Cardio', items: [
    { id: 'caminadora', label: 'Caminadora' }, { id: 'bici', label: 'Bicicleta estática' },
    { id: 'eliptica', label: 'Elíptica' }, { id: 'remadora', label: 'Remadora' }, { id: 'escaladora', label: 'Escaladora' } ] },
  { title: 'Accesorios', items: [
    { id: 'colchoneta', label: 'Colchoneta' }, { id: 'foam', label: 'Foam roller' },
    { id: 'balon', label: 'Balón medicinal' }, { id: 'cuerda', label: 'Cuerda para saltar' }, { id: 'ab-wheel', label: 'Ab wheel' } ] },
]

const E = (e: Exercise) => e

/** Biblioteca de muestra. El entrenador la ampliará desde el panel admin. */
export const EXERCISES: Exercise[] = [
  E({ id: 'press-banca', name: 'Press de banca con barra', primary: 'pecho', secondary: ['tríceps', 'hombros'], equip: ['gym', 'barra-olimpica', 'barra-recta'], minLevel: 'principiante', stress: ['hombro', 'muñeca'], pattern: 'empuje horizontal',
    how: 'Escápulas juntas y abajo, pies firmes. Baja la barra controlada al pecho medio y empuja sin despegar la espalda del banco.', mistakes: ['Rebotar la barra', 'Codos muy abiertos', 'Despegar glúteos'], variants: ['Press con mancuernas', 'Press inclinado'] }),
  E({ id: 'press-mancuernas', name: 'Press con mancuernas', primary: 'pecho', secondary: ['tríceps', 'hombros'], equip: ['gym', 'mancuernas'], minLevel: 'principiante', stress: ['hombro'], pattern: 'empuje horizontal',
    how: 'Mancuernas a la altura del pecho, codos a unos 45°. Empuja hacia arriba y une sin chocar.', mistakes: ['Rango corto', 'Muñecas dobladas'], variants: ['Press inclinado', 'Press en suelo'] }),
  E({ id: 'press-inclinado', name: 'Press inclinado con mancuernas', primary: 'pecho', secondary: ['hombros', 'tríceps'], equip: ['gym', 'mancuernas'], minLevel: 'intermedio', stress: ['hombro'], pattern: 'empuje inclinado',
    how: 'Banco a 30°. Controla la bajada y empuja en línea hacia el techo.', mistakes: ['Banco muy vertical', 'Arquear lumbar'], variants: ['Press inclinado con barra'] }),
  E({ id: 'flexiones', name: 'Flexiones', primary: 'pecho', secondary: ['tríceps', 'hombros', 'core'], equip: ['peso-corporal'], minLevel: 'principiante', stress: ['muñeca', 'hombro'], pattern: 'empuje horizontal',
    how: 'Cuerpo en línea recta, codos a 45°. Baja hasta rozar el pecho y empuja.', mistakes: ['Cadera caída', 'Cabeza adelantada'], variants: ['Flexiones inclinadas', 'Flexiones con rodillas'] }),
  E({ id: 'aperturas-polea', name: 'Aperturas en polea', primary: 'pecho', secondary: [], equip: ['gym', 'polea', 'bandas'], minLevel: 'intermedio', stress: ['hombro'], pattern: 'aislamiento pecho',
    how: 'Ligera flexión de codo fija, abraza hacia el centro apretando el pecho.', mistakes: ['Convertirlo en press', 'Balancear el tronco'], variants: ['Aperturas con mancuernas'] }),
  E({ id: 'dominadas', name: 'Dominadas', primary: 'espalda', secondary: ['bíceps', 'core'], equip: ['gym', 'dominadas'], minLevel: 'intermedio', stress: ['hombro', 'codo'], pattern: 'tracción vertical',
    how: 'Agarre algo más ancho que hombros. Lleva el pecho a la barra bajando escápulas.', mistakes: ['Columpiarse', 'Rango incompleto'], variants: ['Jalón al pecho', 'Dominadas asistidas con banda'] }),
  E({ id: 'jalon-pecho', name: 'Jalón al pecho', primary: 'espalda', secondary: ['bíceps'], equip: ['gym', 'polea', 'multi', 'bandas'], minLevel: 'principiante', stress: ['hombro'], pattern: 'tracción vertical',
    how: 'Pecho alto, tira de la barra hacia la clavícula llevando codos al suelo.', mistakes: ['Inclinarse hacia atrás', 'Tirar con los brazos'], variants: ['Dominadas', 'Jalón unilateral'] }),
  E({ id: 'remo-barra', name: 'Remo con barra', primary: 'espalda', secondary: ['bíceps', 'posterior'], equip: ['gym', 'barra-olimpica', 'barra-recta'], minLevel: 'intermedio', stress: ['lumbar', 'codo'], pattern: 'tracción horizontal',
    how: 'Tronco inclinado con espalda neutra. Lleva la barra al abdomen sin impulso.', mistakes: ['Redondear la espalda', 'Usar impulso'], variants: ['Remo con mancuerna', 'Remo en polea'] }),
  E({ id: 'remo-mancuerna', name: 'Remo con mancuerna a una mano', primary: 'espalda', secondary: ['bíceps'], equip: ['gym', 'mancuernas', 'kettlebells'], minLevel: 'principiante', stress: ['codo'], pattern: 'tracción horizontal',
    how: 'Apoya una mano en un banco. Tira del codo hacia la cadera sin rotar el tronco.', mistakes: ['Rotar el tronco', 'Rango corto'], variants: ['Remo en polea baja'] }),
  E({ id: 'remo-banda', name: 'Remo con banda', primary: 'espalda', secondary: ['bíceps'], equip: ['bandas', 'bandas-tubulares', 'trx', 'polea'], minLevel: 'principiante', stress: ['codo'], pattern: 'tracción horizontal',
    how: 'Ancla la banda a la altura del pecho, tira llevando codos atrás y junta escápulas.', mistakes: ['Encogerse de hombros'], variants: ['Remo en TRX'] }),
  E({ id: 'press-militar', name: 'Press militar con mancuernas', primary: 'hombros', secondary: ['tríceps'], equip: ['gym', 'mancuernas', 'barra-olimpica'], minLevel: 'principiante', stress: ['hombro', 'lumbar'], pattern: 'empuje vertical',
    how: 'Core firme, empuja sobre la cabeza sin arquear la zona lumbar.', mistakes: ['Arquear la espalda', 'Rango corto'], variants: ['Press con banda', 'Pike push-up'] }),
  E({ id: 'pike-pushup', name: 'Flexiones en pica', primary: 'hombros', secondary: ['tríceps'], equip: ['peso-corporal'], minLevel: 'intermedio', stress: ['hombro', 'muñeca'], pattern: 'empuje vertical',
    how: 'Cadera alta en V invertida. Baja la cabeza entre las manos y empuja.', mistakes: ['Cadera baja'], variants: ['Flexiones inclinadas con pies elevados'] }),
  E({ id: 'elevaciones-laterales', name: 'Elevaciones laterales', primary: 'hombros', secondary: [], equip: ['gym', 'mancuernas', 'bandas'], minLevel: 'principiante', stress: ['hombro'], pattern: 'aislamiento hombro',
    how: 'Ligera inclinación, sube hasta la altura de hombros con codos algo flexionados.', mistakes: ['Impulso con el tronco', 'Subir con el trapecio'], variants: ['Elevaciones en polea'] }),
  E({ id: 'curl-biceps', name: 'Curl de bíceps con mancuernas', primary: 'bíceps', secondary: [], equip: ['gym', 'mancuernas', 'kettlebells', 'bandas'], minLevel: 'principiante', stress: ['codo', 'muñeca'], pattern: 'flexión de codo',
    how: 'Codos pegados al torso, sube controlado y baja en 2–3 segundos.', mistakes: ['Balancear', 'Codos adelantados'], variants: ['Curl martillo', 'Curl con barra'] }),
  E({ id: 'curl-martillo', name: 'Curl martillo', primary: 'bíceps', secondary: ['antebrazo'], equip: ['gym', 'mancuernas', 'kettlebells'], minLevel: 'principiante', stress: ['codo'], pattern: 'flexión de codo',
    how: 'Agarre neutro, codos fijos junto al cuerpo.', mistakes: ['Impulso'], variants: ['Curl con banda'] }),
  E({ id: 'triceps-polea', name: 'Extensión de tríceps en polea', primary: 'tríceps', secondary: [], equip: ['gym', 'polea', 'bandas'], minLevel: 'principiante', stress: ['codo'], pattern: 'extensión de codo',
    how: 'Codos pegados, extiende completo y vuelve controlado.', mistakes: ['Abrir codos', 'Inclinarse sobre la polea'], variants: ['Fondos en banco'] }),
  E({ id: 'fondos-banco', name: 'Fondos en banco', primary: 'tríceps', secondary: ['pecho', 'hombros'], equip: ['peso-corporal', 'banco-plano', 'banco-ajustable'], minLevel: 'principiante', stress: ['hombro', 'muñeca'], pattern: 'extensión de codo',
    how: 'Manos en el borde, baja hasta ~90° de codo sin hundir los hombros.', mistakes: ['Bajar demasiado', 'Hombros hacia adelante'], variants: ['Extensión sobre la cabeza'] }),
  E({ id: 'extension-overhead', name: 'Extensión de tríceps sobre la cabeza', primary: 'tríceps', secondary: [], equip: ['gym', 'mancuernas', 'polea', 'bandas', 'kettlebells'], minLevel: 'intermedio', stress: ['codo', 'hombro'], pattern: 'extensión de codo',
    how: 'Codos apuntando al frente, baja detrás de la cabeza y extiende.', mistakes: ['Abrir codos'], variants: ['Extensión en polea'] }),
  E({ id: 'sentadilla', name: 'Sentadilla con barra', primary: 'cuádriceps', secondary: ['posterior', 'core'], equip: ['gym', 'barra-olimpica', 'rack'], minLevel: 'intermedio', stress: ['rodilla', 'lumbar', 'cadera'], pattern: 'sentadilla',
    how: 'Barra estable sobre trapecio, pecho alto. Baja con control hasta paralelo o más y sube empujando el suelo.', mistakes: ['Rodillas hacia dentro', 'Talones levantados', 'Redondear lumbar'], variants: ['Sentadilla goblet', 'Prensa'] }),
  E({ id: 'sentadilla-goblet', name: 'Sentadilla goblet', primary: 'cuádriceps', secondary: ['posterior', 'core'], equip: ['gym', 'mancuernas', 'kettlebells'], minLevel: 'principiante', stress: ['rodilla'], pattern: 'sentadilla',
    how: 'Sostén la carga al pecho, baja con torso erguido y rodillas siguiendo la línea de los pies.', mistakes: ['Torso inclinado'], variants: ['Sentadilla en caja'] }),
  E({ id: 'sentadilla-peso-corporal', name: 'Sentadilla con peso corporal', primary: 'cuádriceps', secondary: ['posterior'], equip: ['peso-corporal'], minLevel: 'principiante', stress: ['rodilla'], pattern: 'sentadilla',
    how: 'Pies al ancho de hombros, baja con control y sube empujando el suelo.', mistakes: ['Rodillas hacia dentro'], variants: ['Sentadilla a caja', 'Sentadilla búlgara'] }),
  E({ id: 'prensa', name: 'Prensa de piernas', primary: 'cuádriceps', secondary: ['posterior'], equip: ['gym', 'prensa'], minLevel: 'principiante', stress: ['rodilla'], pattern: 'sentadilla guiada',
    how: 'Espalda pegada al respaldo. Baja hasta ~90° de rodilla sin que la cadera se despegue.', mistakes: ['Cadera despegada', 'Bloquear rodillas'], variants: ['Sentadilla goblet'] }),
  E({ id: 'zancadas', name: 'Zancadas caminando', primary: 'cuádriceps', secondary: ['posterior'], equip: ['peso-corporal', 'mancuernas'], minLevel: 'principiante', stress: ['rodilla', 'cadera'], pattern: 'unilateral',
    how: 'Paso largo, rodilla delantera alineada con el pie, baja vertical.', mistakes: ['Paso corto', 'Rodilla hacia dentro'], variants: ['Zancada inversa', 'Sentadilla búlgara'] }),
  E({ id: 'extension-pierna', name: 'Extensión de piernas', primary: 'cuádriceps', secondary: [], equip: ['gym', 'ext-pierna'], minLevel: 'principiante', stress: ['rodilla'], pattern: 'aislamiento cuádriceps',
    how: 'Sube con control y pausa un segundo arriba.', mistakes: ['Impulso'], variants: ['Sentadilla búlgara'] }),
  E({ id: 'peso-muerto-rumano', name: 'Peso muerto rumano', primary: 'posterior', secondary: ['espalda', 'core'], equip: ['gym', 'barra-olimpica', 'barra-recta', 'mancuernas', 'kettlebells'], minLevel: 'principiante', stress: ['lumbar', 'cadera'], pattern: 'bisagra de cadera',
    how: 'Rodillas ligeramente flexionadas, lleva la cadera atrás con espalda neutra hasta sentir el estiramiento.', mistakes: ['Redondear la espalda', 'Flexionar de más las rodillas'], variants: ['Buenos días', 'Puente de glúteo'] }),
  E({ id: 'puente-gluteo', name: 'Puente de glúteo', primary: 'posterior', secondary: ['core'], equip: ['peso-corporal', 'mancuernas', 'barra-olimpica', 'discos'], minLevel: 'principiante', stress: ['lumbar'], pattern: 'extensión de cadera',
    how: 'Espalda apoyada, sube la cadera apretando glúteos y evita hiperextender lumbar.', mistakes: ['Arquear lumbar'], variants: ['Hip thrust', 'Puente a una pierna'] }),
  E({ id: 'curl-femoral', name: 'Curl femoral', primary: 'posterior', secondary: [], equip: ['gym', 'curl-femoral'], minLevel: 'principiante', stress: ['rodilla'], pattern: 'flexión de rodilla',
    how: 'Cadera apoyada, flexiona controlando la fase excéntrica.', mistakes: ['Despegar cadera'], variants: ['Curl nórdico asistido'] }),
  E({ id: 'curl-femoral-suelo', name: 'Curl de isquios con deslizamiento', primary: 'posterior', secondary: ['core'], equip: ['peso-corporal', 'colchoneta'], minLevel: 'intermedio', stress: ['rodilla'], pattern: 'flexión de rodilla',
    how: 'Puente de glúteo y desliza los talones hacia afuera y de vuelta con control.', mistakes: ['Cadera caída'], variants: ['Puente de glúteo'] }),
  E({ id: 'elevacion-talones', name: 'Elevación de talones', primary: 'pantorrillas', secondary: [], equip: ['peso-corporal', 'gym', 'mancuernas'], minLevel: 'principiante', stress: ['tobillo'], pattern: 'plantiflexión',
    how: 'Sube al máximo, pausa arriba y baja hasta estirar por completo.', mistakes: ['Rebotar', 'Rango corto'], variants: ['A una pierna'] }),
  E({ id: 'plancha', name: 'Plancha', primary: 'core', secondary: ['hombros'], equip: ['peso-corporal', 'colchoneta'], minLevel: 'principiante', stress: ['hombro'], pattern: 'estabilidad',
    how: 'Cuerpo en línea, glúteos y abdomen firmes. Respira sin perder la posición.', mistakes: ['Cadera caída', 'Cadera muy alta'], variants: ['Plancha lateral', 'Dead bug'] }),
  E({ id: 'dead-bug', name: 'Dead bug', primary: 'core', secondary: [], equip: ['peso-corporal', 'colchoneta'], minLevel: 'principiante', stress: [], pattern: 'estabilidad',
    how: 'Espalda baja pegada al suelo, extiende brazo y pierna contrarios sin perder contacto.', mistakes: ['Arquear lumbar'], variants: ['Plancha'] }),
  E({ id: 'crunch-polea', name: 'Crunch en polea', primary: 'core', secondary: [], equip: ['gym', 'polea', 'bandas'], minLevel: 'intermedio', stress: ['lumbar', 'cuello'], pattern: 'flexión de tronco',
    how: 'Redondea el tronco llevando costillas hacia la pelvis, sin tirar con los brazos.', mistakes: ['Tirar con los brazos'], variants: ['Dead bug'] }),
]

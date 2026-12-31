import { createClient } from '@supabase/supabase-js'

// Solo la URL y la llave publicable: la llave secreta nunca llega al navegador.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/** null si faltan las variables de entorno; la app lo avisa en vez de fallar. */
export const supabase = url && key ? createClient(url, key) : null

export const MISSING_CONFIG = 'Las cuentas no están configuradas en este sitio (faltan las variables de Supabase).'

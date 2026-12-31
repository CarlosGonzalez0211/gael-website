import { useCallback, useEffect, useState } from 'react'
import { MISSING_CONFIG, supabase } from '../lib/supabase'
import type { Client, ClientStatus, Plan } from '../types'

/** Versión del texto legal que se acepta. Cambiarla cuando asesoría legal publique el definitivo. */
export const CONSENT_VERSION = 'borrador-0'

export type Account = Pick<Client, 'id' | 'name' | 'email' | 'plan' | 'status' | 'registeredAt' | 'renewalAt' | 'billing' | 'cancels'>
interface Loaded { userId: string; role: 'cliente' | 'admin'; accounts: Account[]; healthConsent: boolean }
interface Sub { client_id: string; plan_code: Plan; status: string; current_period_end: string | null; provider: string | null; cancel_at_period_end: boolean }
interface Profile { id: string; role: 'cliente' | 'admin'; full_name: string; email: string; account_status: string; created_at: string }

function toAccount(p: Profile, subs: Sub[]): Account {
  const mine = subs.filter(s => s.client_id === p.id)
  const ends = (s: Sub) => (s.current_period_end ? new Date(s.current_period_end).getTime() : 0)
  const current = mine.find(s => ['active', 'cancelled'].includes(s.status) && ends(s) > Date.now())
  const lapsed = !current && mine.some(s => s.status === 'active')
  const status: ClientStatus = p.account_status === 'suspendido' ? 'suspendido' : lapsed ? 'vencido' : 'nuevo'
  return { id: p.id, name: p.full_name || p.email, email: p.email, plan: current?.plan_code ?? 'free', status, registeredAt: p.created_at, renewalAt: current?.current_period_end ?? undefined, billing: mine.some(s => s.provider === 'stripe' && ['active', 'past_due'].includes(s.status)), cancels: current?.cancel_at_period_end }
}

async function fetchAccounts(userId: string): Promise<Loaded> {
  const db = supabase!
  const own = await db.from('profiles').select('*').eq('id', userId).single()
  if (own.error) throw own.error
  const me = own.data as Profile
  const admin = me.role === 'admin'
  const profiles = admin ? await db.from('profiles').select('*').eq('role', 'cliente').order('created_at', { ascending: false }) : { data: [me], error: null }
  const subs = await db.from('subscriptions').select('client_id, plan_code, status, current_period_end, provider, cancel_at_period_end')
  const consent = await db.from('consents').select('id').eq('client_id', userId).eq('kind', 'health_data').limit(1)
  const error = profiles.error ?? subs.error ?? consent.error
  if (error) throw error
  return { userId, role: me.role, healthConsent: !!consent.data?.length, accounts: (profiles.data as Profile[]).map(p => toAccount(p, subs.data as Sub[])) }
}

/** Mensajes de Supabase Auth en español. */
function explain(message: string) {
  if (/invalid login credentials/i.test(message)) return 'Correo o contraseña incorrectos.'
  if (/email not confirmed/i.test(message)) return 'Confirma tu correo antes de entrar. Revisa tu bandeja.'
  if (/already registered/i.test(message)) return 'Ya existe una cuenta con ese correo.'
  if (/rate limit|security purposes/i.test(message)) return 'Demasiados intentos. Espera unos minutos.'
  if (/password/i.test(message)) return 'La contraseña no cumple los requisitos (mínimo 8 caracteres y distinta a la anterior).'
  return `No se pudo completar: ${message}`
}

const NONE: Account[] = []

export function useAuth() {
  // undefined: todavía no sabemos si hay sesión
  const [userId, setUserId] = useState<string | null | undefined>(supabase ? undefined : null)
  const [data, setData] = useState<Loaded | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supabase) return
    // No llamar a Supabase dentro de este callback: puede bloquearse.
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => setUserId(session?.user.id ?? null))
    return () => sub.subscription.unsubscribe()
  }, [])

  const reload = useCallback(async () => {
    if (!userId) { setData(null); return }
    try { setData(await fetchAccounts(userId)); setError('') }
    catch (e: any) { setError(`No pudimos cargar tu cuenta: ${e.message}`); setData(null); await supabase!.auth.signOut() }
  }, [userId])

  useEffect(() => { void reload() }, [reload])

  const current = data && data.userId === userId ? data : null
  const run = async (result: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await result
    if (error) return explain(error.message)
    await reload()
    return ''
  }
  const need = () => supabase!

  return {
    ready: userId === null || !!current, reload,
    userId, error, role: current?.role, accounts: current?.accounts ?? NONE, healthConsent: current?.healthConsent ?? false,
    signIn: async (email: string, password: string) => supabase ? run(need().auth.signInWithPassword({ email, password })) : MISSING_CONFIG,
    /** Devuelve 'confirmar' si Supabase pide confirmar el correo antes de entrar. */
    signUp: async (name: string, email: string, password: string) => {
      if (!supabase) return MISSING_CONFIG
      const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name, consent_version: CONSENT_VERSION }, emailRedirectTo: `${window.location.origin}/login` } })
      if (error) return explain(error.message)
      return data.session ? '' : 'confirmar'
    },
    signOut: async () => { await supabase?.auth.signOut() },
    requestReset: async (email: string) => supabase ? run(need().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/nueva-contrasena` })) : MISSING_CONFIG,
    updatePassword: async (password: string) => supabase ? run(need().auth.updateUser({ password })) : MISSING_CONFIG,
    acceptHealthConsent: async () => run(need().from('consents').insert({ client_id: userId, kind: 'health_data', document_version: CONSENT_VERSION })),
    saveName: async (name: string) => run(need().from('profiles').update({ full_name: name }).eq('id', userId!)),
    setPlan: async (client: string, plan: Plan) => run(need().rpc('admin_set_plan', { client, plan })),
    setAccountStatus: async (client: string, status: 'activo' | 'suspendido') => run(need().rpc('admin_set_account_status', { client, new_status: status })),
  }
}

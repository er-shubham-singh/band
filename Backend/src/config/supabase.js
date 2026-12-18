import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

let cachedPublicClient = null
let cachedAdminClient = null

export function isSupabaseConfigured() {
  return Boolean(
    process.env.SUPABASE_URL &&
      (process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)
  )
}

export function getSupabaseClient() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_PUBLISHABLE_KEY

  if (!url || !key) {
    throw new Error(
      'SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be configured in Backend/.env'
    )
  }

  if (!cachedPublicClient) {
    cachedPublicClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }
  return cachedPublicClient
}

/**
 * Backend-only privileged client when SUPABASE_SERVICE_ROLE_KEY is configured.
 * Never expose this client or its key to the frontend.
 */
export function getSupabaseAdminClient() {
  const url = process.env.SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    return null
  }

  if (!cachedAdminClient) {
    cachedAdminClient = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }
  return cachedAdminClient
}

export async function checkSupabaseConnection() {
  if (!isSupabaseConfigured()) {
    return { configured: false, connected: false }
  }

  const url = process.env.SUPABASE_URL.replace(/\/+$/, '')
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY

  const supabase = getSupabaseClient()
  const [{ error: sdkAuthError }, dataApiProbe, authHealthRes] = await Promise.all([
    supabase.auth.getSession(),
    supabase.from('_supabase_health_probe').select('*').limit(1),
    fetch(`${url}/auth/v1/health`, {
      headers: { apikey: key },
      signal: AbortSignal.timeout(8000),
    }),
  ])

  const authHealth = await authHealthRes.json().catch(() => null)
  const dataApiConnected =
    !dataApiProbe.error || dataApiProbe.error.code === 'PGRST205'
  const connected = authHealthRes.ok && !sdkAuthError && dataApiConnected

  return {
    configured: true,
    connected,
    projectUrl: url,
    authStatus: authHealthRes.status,
    authVersion: authHealth?.version || null,
    dataApiConnected,
    dataApiStatus: dataApiProbe.status,
    hasServiceRoleKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
  }
}

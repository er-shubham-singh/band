import { createBrowserClient } from '@supabase/ssr'
import { getPublicSupabaseEnvConfig, SUPABASE_ENV_ERROR_MESSAGE } from './env'

export function isSupabaseConfigured(): boolean {
  return Boolean(getPublicSupabaseEnvConfig())
}

export function createClient() {
  const config = getPublicSupabaseEnvConfig()

  if (!config) {
    throw new Error(SUPABASE_ENV_ERROR_MESSAGE)
  }

  return createBrowserClient(config.url, config.publishableKey)
}

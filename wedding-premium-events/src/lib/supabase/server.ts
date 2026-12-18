import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { getPublicSupabaseEnvConfig, SUPABASE_ENV_ERROR_MESSAGE } from './env'

export function isSupabaseServerConfigured(): boolean {
  return Boolean(getPublicSupabaseEnvConfig())
}

export async function createClient() {
  const config = getPublicSupabaseEnvConfig()

  if (!config) {
    throw new Error(SUPABASE_ENV_ERROR_MESSAGE)
  }

  const cookieStore = await cookies()

  return createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        } catch {
          // Called from a Server Component; middleware handles cookie refresh.
        }
      },
    },
  })
}

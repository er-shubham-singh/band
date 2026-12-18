export const SUPABASE_ENV_ERROR_MESSAGE =
  'Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) are not configured.'

/**
 * Resolves public Supabase URL and publishable/anon key using static process.env
 * dot-notation lookups so Next.js can inline NEXT_PUBLIC_* values on both client and server.
 */
export function getPublicSupabaseEnvConfig(): {
  url: string
  publishableKey: string
} | null {
  const isServer = typeof window === 'undefined'
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    (isServer ? process.env.SUPABASE_URL?.trim() : '') ||
    ''
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    (isServer
      ? process.env.SUPABASE_PUBLISHABLE_KEY?.trim() ||
        process.env.SUPABASE_ANON_KEY?.trim()
      : '') ||
    ''

  if (!url || !publishableKey) {
    return null
  }

  return { url, publishableKey }
}

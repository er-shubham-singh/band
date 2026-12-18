import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getPublicSupabaseEnvConfig } from './env'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const config = getPublicSupabaseEnvConfig()

  if (!config) {
    return supabaseResponse
  }

  const supabase = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        )
        supabaseResponse = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        )
        if (headers) {
          Object.entries(headers).forEach(([k, v]) => {
            if (typeof v === 'string') {
              supabaseResponse.headers.set(k, v)
            }
          })
        }
      },
    },
  })

  // Refresh session claims if a Supabase auth cookie exists; never block existing routes.
  const hasSupabaseCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith('sb-'))

  if (hasSupabaseCookie) {
    await supabase.auth.getClaims()
  }

  return supabaseResponse
}

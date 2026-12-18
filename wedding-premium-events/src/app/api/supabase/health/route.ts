import { NextResponse } from 'next/server'
import { createClient, isSupabaseServerConfigured } from '@/lib/supabase/server'

export async function GET() {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json(
      {
        success: false,
        connected: false,
        message: 'Supabase environment variables are not configured.',
      },
      { status: 503 }
    )
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/+$/, '')
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!

  try {
    const supabase = await createClient()
    const [{ data: sessionData, error: authError }, dataApiProbe, authHealthRes] =
      await Promise.all([
        supabase.auth.getSession(),
        supabase.from('_supabase_health_probe').select('*').limit(1),
        fetch(`${supabaseUrl}/auth/v1/health`, {
          headers: { apikey: publishableKey },
          cache: 'no-store',
          signal: AbortSignal.timeout(8000),
        }),
      ])

    const authHealth = await authHealthRes.json().catch(() => null)
    const dataApiOk = !dataApiProbe.error || dataApiProbe.error.code === 'PGRST205'
    const connected = authHealthRes.ok && dataApiOk && !authError

    return NextResponse.json(
      {
        success: connected,
        connected,
        projectUrl: supabaseUrl,
        authService: {
          ok: authHealthRes.ok,
          status: authHealthRes.status,
          version: authHealth?.version || null,
        },
        dataApi: {
          ok: dataApiOk,
          status: dataApiProbe.status,
        },
        hasActiveSupabaseSession: Boolean(sessionData?.session),
      },
      { status: connected ? 200 : 502 }
    )
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        connected: false,
        message:
          error instanceof Error
            ? `Supabase health check failed: ${error.message}`
            : 'Supabase health check failed',
      },
      { status: 502 }
    )
  }
}

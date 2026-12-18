import { NextRequest, NextResponse } from 'next/server'
import { getBackendApiUrl, isBackendConfiguredForRuntime } from '@/lib/api'

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  if (!isBackendConfiguredForRuntime()) {
    return NextResponse.json(
      { success: false, message: 'Backend API URL is not configured' },
      { status: 503 }
    )
  }

  const { path } = await context.params
  const targetUrl = `${getBackendApiUrl()}/api/media/${path.join('/')}`

  try {
    const res = await fetch(targetUrl, {
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    })

    if (!res.ok) {
      return new NextResponse(null, { status: res.status })
    }

    const headers = new Headers()
    const ct = res.headers.get('content-type')
    const cc = res.headers.get('cache-control')
    if (ct) headers.set('content-type', ct)
    if (cc) headers.set('cache-control', cc)

    const buf = await res.arrayBuffer()
    return new NextResponse(buf, { status: res.status, headers })
  } catch (error) {
    console.error(
      '[api/media proxy] Failed to fetch media:',
      error instanceof Error ? error.message : error
    )
    return new NextResponse(null, { status: 502 })
  }
}

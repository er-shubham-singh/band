import { NextRequest, NextResponse } from 'next/server'
import { getBackendApiUrl, isBackendConfiguredForRuntime } from '@/lib/api'

function stripCookieDomain(cookieStr: string): string {
  return cookieStr.replace(/;\s*domain=[^;]+/gi, '')
}

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  if (!isBackendConfiguredForRuntime()) {
    console.error(
      '[api/backend proxy] BACKEND_API_URL is missing or points to localhost in production.'
    )
    return NextResponse.json(
      {
        success: false,
        message:
          'Backend API URL is not configured in production environment variables (BACKEND_API_URL).',
      },
      { status: 503 }
    )
  }

  const backendBaseUrl = getBackendApiUrl()
  const { path } = await context.params
  const targetPath = path.join('/')
  const search = request.nextUrl.search || ''
  const targetUrl = `${backendBaseUrl}/api/${targetPath}${search}`

  const headers = new Headers()
  const forwardHeaders = [
    'authorization',
    'cookie',
    'content-type',
    'x-bootstrap-secret',
    'origin',
    'x-forwarded-host',
    'x-forwarded-proto',
  ]
  for (const name of forwardHeaders) {
    const val = request.headers.get(name)
    if (val) {
      headers.set(name, val)
    }
  }

  const method = request.method.toUpperCase()
  const hasBody = method !== 'GET' && method !== 'HEAD'
  const bodyBuffer = hasBody ? await request.arrayBuffer() : undefined

  try {
    const backendResponse = await fetch(targetUrl, {
      method,
      headers,
      body: bodyBuffer,
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    })

    const responseHeaders = new Headers()
    const contentType = backendResponse.headers.get('content-type')
    if (contentType) {
      responseHeaders.set('content-type', contentType)
    }

    const getSetCookie = (
      backendResponse.headers as Headers & { getSetCookie?: () => string[] }
    ).getSetCookie
    const setCookies =
      typeof getSetCookie === 'function'
        ? getSetCookie.call(backendResponse.headers)
        : []

    if (setCookies.length > 0) {
      for (const c of setCookies) {
        responseHeaders.append('set-cookie', stripCookieDomain(c))
      }
    } else {
      const singleCookie = backendResponse.headers.get('set-cookie')
      if (singleCookie) {
        responseHeaders.set('set-cookie', stripCookieDomain(singleCookie))
      }
    }

    const data = await backendResponse.arrayBuffer()
    return new NextResponse(data, {
      status: backendResponse.status,
      headers: responseHeaders,
    })
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : 'Unknown network error'
    const causeCode =
      error instanceof Error &&
      error.cause &&
      typeof error.cause === 'object' &&
      'code' in error.cause
        ? String((error.cause as { code?: unknown }).code)
        : undefined

    console.error(
      `[api/backend proxy] ${method} /api/${targetPath} failed:`,
      errMsg,
      causeCode ? `(${causeCode})` : ''
    )

    return NextResponse.json(
      {
        success: false,
        message: `Backend service unavailable: ${errMsg}${
          causeCode ? ` (${causeCode})` : ''
        }`,
      },
      { status: 502 }
    )
  }
}

export const GET = proxyRequest
export const POST = proxyRequest
export const PUT = proxyRequest
export const PATCH = proxyRequest
export const DELETE = proxyRequest

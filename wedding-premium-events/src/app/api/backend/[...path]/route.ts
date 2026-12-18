import { NextRequest, NextResponse } from 'next/server'

const BACKEND_BASE_URL =
  process.env.BACKEND_API_URL?.replace(/\/+$/, '') || 'http://localhost:5000'

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params
  const targetPath = path.join('/')
  const search = request.nextUrl.search || ''
  const targetUrl = `${BACKEND_BASE_URL}/api/${targetPath}${search}`

  const headers = new Headers()
  const forwardHeaders = ['authorization', 'cookie', 'content-type', 'x-bootstrap-secret']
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
    })

    const responseHeaders = new Headers()
    const contentType = backendResponse.headers.get('content-type')
    if (contentType) {
      responseHeaders.set('content-type', contentType)
    }

    const setCookieHeader = backendResponse.headers.get('set-cookie')
    if (setCookieHeader) {
      responseHeaders.set('set-cookie', setCookieHeader)
    }

    const data = await backendResponse.arrayBuffer()
    return new NextResponse(data, {
      status: backendResponse.status,
      headers: responseHeaders,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? `Backend service unavailable: ${error.message}`
            : 'Backend service unavailable',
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

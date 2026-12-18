import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getBackendApiUrl, isBackendConfiguredForRuntime } from '@/lib/api'

export async function POST(request: NextRequest) {
  if (!isBackendConfiguredForRuntime()) {
    return NextResponse.json(
      { success: false, message: 'Backend API URL is not configured' },
      { status: 503 }
    )
  }

  try {
    const headers = new Headers()
    const auth = request.headers.get('authorization')
    const cookie = request.headers.get('cookie')
    if (auth) headers.set('authorization', auth)
    if (cookie) headers.set('cookie', cookie)

    const authCheck = await fetch(`${getBackendApiUrl()}/api/admin/auth/me`, {
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })

    if (!authCheck.ok) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }

    revalidatePath('/', 'layout')
    revalidatePath('/')
    revalidatePath('/about')
    revalidatePath('/services')
    revalidatePath('/gallery')
    revalidatePath('/packages')
    revalidatePath('/contact')

    return NextResponse.json({ success: true, revalidated: true })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Revalidation error',
      },
      { status: 500 }
    )
  }
}

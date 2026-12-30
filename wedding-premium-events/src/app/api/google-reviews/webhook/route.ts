import crypto from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import {
  getGoogleBusinessReviews,
  invalidateGoogleReviewsCache,
} from '@/lib/googleReviews'

export const dynamic = 'force-dynamic'

function isAuthorizedWebhookRequest(request: NextRequest): boolean {
  const expectedSecret = process.env.GOOGLE_GBP_WEBHOOK_SECRET?.trim() || ''
  if (!expectedSecret) return false

  const queryToken = request.nextUrl.searchParams.get('token')?.trim() || ''
  const authHeader = request.headers.get('authorization') || ''
  const bearerToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length).trim()
    : ''

  const provided = queryToken || bearerToken
  if (!provided) return false

  const a = Buffer.from(expectedSecret, 'utf8')
  const b = Buffer.from(provided, 'utf8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export async function POST(request: NextRequest) {
  const expectedSecret = process.env.GOOGLE_GBP_WEBHOOK_SECRET?.trim() || ''
  if (!expectedSecret) {
    return NextResponse.json(
      {
        success: false,
        message: 'GOOGLE_GBP_WEBHOOK_SECRET is not configured.',
      },
      { status: 503 }
    )
  }

  if (!isAuthorizedWebhookRequest(request)) {
    return NextResponse.json(
      { success: false, message: 'Unauthorized webhook request.' },
      { status: 401 }
    )
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      message?: { data?: string }
    }

    let notificationType = 'unknown'
    if (body?.message?.data) {
      try {
        const decoded = Buffer.from(body.message.data, 'base64').toString('utf8')
        const parsed = JSON.parse(decoded) as { type?: string }
        if (parsed?.type) notificationType = parsed.type
      } catch {
        // Accept valid Pub/Sub envelope even if payload JSON varies
      }
    }

    invalidateGoogleReviewsCache()
    await getGoogleBusinessReviews({ forceRefresh: true })
    revalidatePath('/')

    return NextResponse.json({
      success: true,
      revalidated: true,
      notificationType,
    })
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to process Google Business notification.' },
      { status: 500 }
    )
  }
}

import { NextRequest, NextResponse } from 'next/server'
import {
  getGoogleBusinessReviews,
  toPublicGoogleReviewsPayload,
} from '@/lib/googleReviews'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const forceRefresh = request.nextUrl.searchParams.get('refresh') === '1'
  const result = await getGoogleBusinessReviews({ forceRefresh })
  const payload = toPublicGoogleReviewsPayload(result)

  const httpStatus =
    payload.status === 'service_error' && !payload.isStale ? 503 : 200

  return NextResponse.json(payload, {
    status: httpStatus,
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  })
}

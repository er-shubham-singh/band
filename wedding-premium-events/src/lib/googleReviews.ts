import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import type {
  GoogleReviewItem,
  PublicGoogleReviewsPayload,
  ServerGoogleReviewsDiagnostics,
} from './googleReviewsTypes'

const DEFAULT_CACHE_TTL_SECONDS = 3600
const MIN_CACHE_TTL_SECONDS = 300
const MAX_CACHE_TTL_SECONDS = 86400
const ERROR_RETRY_BACKOFF_MS = 5 * 60 * 1000
const MANUAL_REFRESH_COOLDOWN_MS = 60 * 1000
const REQUEST_TIMEOUT_MS = 10_000
const CACHE_FILE_PATH = path.join(os.tmpdir(), 'gpb-google-reviews-cache.json')

const STAR_RATING_MAP: Record<string, number> = {
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5,
}

interface InternalCacheState {
  snapshot: ServerGoogleReviewsDiagnostics | null
  expiresAt: number
  lastManualRefreshAt: number
  inFlight: Promise<ServerGoogleReviewsDiagnostics> | null
}

declare global {
  var __gpbGoogleReviewsCache: InternalCacheState | undefined
}

function getCacheState(): InternalCacheState {
  if (!globalThis.__gpbGoogleReviewsCache) {
    globalThis.__gpbGoogleReviewsCache = {
      snapshot: null,
      expiresAt: 0,
      lastManualRefreshAt: 0,
      inFlight: null,
    }
  }
  return globalThis.__gpbGoogleReviewsCache
}

class GoogleReviewsApiError extends Error {
  readonly kind: 'auth_error' | 'service_error'
  readonly code: string

  constructor(
    kind: 'auth_error' | 'service_error',
    code: string,
    message: string
  ) {
    super(message)
    this.kind = kind
    this.code = code
  }
}

function getCacheTtlMs(): number {
  const raw = Number(process.env.GOOGLE_GBP_CACHE_TTL_SECONDS || DEFAULT_CACHE_TTL_SECONDS)
  if (Number.isNaN(raw)) return DEFAULT_CACHE_TTL_SECONDS * 1000
  const clamped = Math.min(MAX_CACHE_TTL_SECONDS, Math.max(MIN_CACHE_TTL_SECONDS, raw))
  return clamped * 1000
}

function sanitizeHttpsUrl(value: string | undefined | null): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed) return null
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' ? parsed.toString() : null
  } catch {
    return null
  }
}

function normalizeAccountId(raw: string | undefined): string {
  if (!raw) return ''
  return raw.trim().replace(/^accounts\//, '')
}

function normalizeLocationId(raw: string | undefined): string {
  if (!raw) return ''
  const trimmed = raw.trim()
  const match = trimmed.match(/(?:^|\/)locations\/([^/]+)$/)
  if (match?.[1]) return match[1]
  return trimmed.replace(/^locations\//, '')
}

function getGoogleReviewsEnvConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() || ''
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || ''
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN?.trim() || ''
  const accountId = normalizeAccountId(process.env.GOOGLE_GBP_ACCOUNT_ID)
  const locationId = normalizeLocationId(process.env.GOOGLE_GBP_LOCATION_ID)
  const explicitReviewUrl = sanitizeHttpsUrl(process.env.GOOGLE_GBP_REVIEW_URL)

  const missingEnvVars: string[] = []
  if (!clientId) missingEnvVars.push('GOOGLE_CLIENT_ID')
  if (!clientSecret) missingEnvVars.push('GOOGLE_CLIENT_SECRET')
  if (!refreshToken) missingEnvVars.push('GOOGLE_REFRESH_TOKEN')
  if (!accountId) missingEnvVars.push('GOOGLE_GBP_ACCOUNT_ID')
  if (!locationId) missingEnvVars.push('GOOGLE_GBP_LOCATION_ID')

  return {
    clientId,
    clientSecret,
    refreshToken,
    accountId,
    locationId,
    explicitReviewUrl,
    missingEnvVars,
    canAttemptFetch: Boolean(clientId && clientSecret && refreshToken && locationId),
  }
}

export function getGoogleReviewsConfigStatus() {
  const cfg = getGoogleReviewsEnvConfig()
  return {
    configured: cfg.canAttemptFetch,
    hasAccountId: Boolean(cfg.accountId),
    hasExplicitReviewUrl: Boolean(cfg.explicitReviewUrl),
    missingEnvVars: cfg.missingEnvVars,
  }
}

async function readDiskSnapshot(): Promise<ServerGoogleReviewsDiagnostics | null> {
  try {
    const raw = await fs.readFile(CACHE_FILE_PATH, 'utf8')
    const parsed = JSON.parse(raw) as {
      snapshot?: ServerGoogleReviewsDiagnostics
      savedAt?: number
    }
    if (
      parsed?.snapshot &&
      (parsed.snapshot.status === 'ok' || parsed.snapshot.status === 'empty')
    ) {
      return parsed.snapshot
    }
  } catch {
    // Disk snapshot unavailable or not yet written
  }
  return null
}

async function writeDiskSnapshot(snapshot: ServerGoogleReviewsDiagnostics): Promise<void> {
  try {
    await fs.writeFile(
      CACHE_FILE_PATH,
      JSON.stringify({ snapshot, savedAt: Date.now() }),
      'utf8'
    )
  } catch {
    // Non-fatal in read-only environments
  }
}

async function exchangeRefreshToken(
  clientId: string,
  clientSecret: string,
  refreshToken: string
): Promise<string> {
  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
  })

  let response: Response
  try {
    response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      cache: 'no-store',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch {
    throw new GoogleReviewsApiError(
      'service_error',
      'oauth_network_error',
      'Unable to reach Google OAuth service.'
    )
  }

  const data = (await response.json().catch(() => ({}))) as {
    access_token?: string
    scope?: string
    error?: string
  }

  if (!response.ok || !data.access_token) {
    if (
      response.status === 400 ||
      response.status === 401 ||
      response.status === 403 ||
      data.error === 'invalid_grant' ||
      data.error === 'invalid_client' ||
      data.error === 'unauthorized_client'
    ) {
      throw new GoogleReviewsApiError(
        'auth_error',
        data.error || `oauth_http_${response.status}`,
        'Google Business Profile OAuth authentication failed.'
      )
    }

    throw new GoogleReviewsApiError(
      'service_error',
      data.error || `oauth_http_${response.status}`,
      'Google OAuth service is temporarily unavailable.'
    )
  }

  if (
    data.scope &&
    !data.scope.split(/\s+/).includes('https://www.googleapis.com/auth/business.manage')
  ) {
    console.warn(
      '[googleReviews] OAuth token response did not list business.manage scope; subsequent API calls may be rejected.'
    )
  }

  return data.access_token
}

async function resolveAccountId(
  accessToken: string,
  configuredAccountId: string
): Promise<string> {
  if (configuredAccountId) return configuredAccountId

  let response: Response
  try {
    response = await fetch(
      'https://mybusinessaccountmanagement.googleapis.com/v1/accounts',
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      }
    )
  } catch {
    throw new GoogleReviewsApiError(
      'service_error',
      'account_lookup_network_error',
      'Unable to query Google Business Profile accounts.'
    )
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new GoogleReviewsApiError(
        'auth_error',
        `accounts_http_${response.status}`,
        'Google Business Profile permission denied while listing accounts.'
      )
    }
    throw new GoogleReviewsApiError(
      'service_error',
      `accounts_http_${response.status}`,
      'Google Business Profile Account Management API is temporarily unavailable.'
    )
  }

  const data = (await response.json().catch(() => ({}))) as {
    accounts?: Array<{ name?: string }>
  }
  const firstAccount = data.accounts?.[0]?.name
  const normalized = normalizeAccountId(firstAccount)
  if (!normalized) {
    throw new GoogleReviewsApiError(
      'auth_error',
      'no_verified_account',
      'No accessible Google Business Profile account was found for the authorized user.'
    )
  }
  return normalized
}

async function fetchLocationMetadata(
  accessToken: string,
  locationId: string
): Promise<{ title: string | null; reviewUrl: string | null }> {
  try {
    const response = await fetch(
      `https://mybusinessbusinessinformation.googleapis.com/v1/locations/${encodeURIComponent(
        locationId
      )}?readMask=title,metadata`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      }
    )
    if (!response.ok) {
      return { title: null, reviewUrl: null }
    }
    const data = (await response.json().catch(() => ({}))) as {
      title?: string
      metadata?: { newReviewUri?: string; mapsUri?: string }
    }
    return {
      title: data.title?.trim() || null,
      reviewUrl:
        sanitizeHttpsUrl(data.metadata?.newReviewUri) ||
        sanitizeHttpsUrl(data.metadata?.mapsUri) ||
        null,
    }
  } catch {
    return { title: null, reviewUrl: null }
  }
}

interface RawGoogleReview {
  reviewId?: string
  name?: string
  reviewer?: {
    displayName?: string
    profilePhotoUrl?: string
  }
  starRating?: string
  comment?: string
  createTime?: string
  updateTime?: string
  reviewReply?: {
    comment?: string
    updateTime?: string
  }
}

function mapRawReview(raw: RawGoogleReview, index: number): GoogleReviewItem {
  const starRating = STAR_RATING_MAP[raw.starRating || ''] ?? 0
  return {
    id: raw.reviewId || raw.name || `gbp-review-${index}`,
    reviewerName: raw.reviewer?.displayName?.trim() || 'Google User',
    profilePhotoUrl: sanitizeHttpsUrl(raw.reviewer?.profilePhotoUrl),
    starRating,
    comment: (raw.comment || '').trim(),
    createTime: raw.createTime || null,
    updateTime: raw.updateTime || raw.createTime || null,
    reply: raw.reviewReply?.comment?.trim()
      ? {
          comment: raw.reviewReply.comment.trim(),
          updateTime: raw.reviewReply.updateTime || null,
        }
      : null,
  }
}

async function fetchFromOfficialGoogleApi(): Promise<ServerGoogleReviewsDiagnostics> {
  const cfg = getGoogleReviewsEnvConfig()
  const ttlMs = getCacheTtlMs()

  if (!cfg.canAttemptFetch) {
    return {
      status: 'unconfigured',
      reviews: [],
      averageRating: null,
      totalReviewCount: null,
      locationName: null,
      googleReviewUrl: cfg.explicitReviewUrl,
      lastSyncedAt: null,
      nextRefreshAt: null,
      isStale: false,
      missingEnvVars: cfg.missingEnvVars,
      errorCode: 'missing_credentials',
      errorMessage:
        'Google Business Profile API credentials and location ID are not configured yet.',
    }
  }

  const accessToken = await exchangeRefreshToken(
    cfg.clientId,
    cfg.clientSecret,
    cfg.refreshToken
  )
  const resolvedAccountId = await resolveAccountId(accessToken, cfg.accountId)

  const reviewsUrl =
    `https://mybusiness.googleapis.com/v4/accounts/${encodeURIComponent(
      resolvedAccountId
    )}/locations/${encodeURIComponent(cfg.locationId)}/reviews` +
    '?pageSize=6&orderBy=updateTime%20desc'

  const [reviewsResponse, locationMeta] = await Promise.all([
    fetch(reviewsUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    }).catch(() => {
      throw new GoogleReviewsApiError(
        'service_error',
        'reviews_network_error',
        'Unable to reach the Google Business Profile Reviews API.'
      )
    }),
    fetchLocationMetadata(accessToken, cfg.locationId),
  ])

  if (!reviewsResponse.ok) {
    if (reviewsResponse.status === 401 || reviewsResponse.status === 403) {
      throw new GoogleReviewsApiError(
        'auth_error',
        `reviews_http_${reviewsResponse.status}`,
        'Google Business Profile API authorization failed or business.manage approval is missing.'
      )
    }
    if (reviewsResponse.status === 404) {
      throw new GoogleReviewsApiError(
        'auth_error',
        'location_not_found',
        'Configured Google Business Profile account or location ID was not found.'
      )
    }
    throw new GoogleReviewsApiError(
      'service_error',
      `reviews_http_${reviewsResponse.status}`,
      reviewsResponse.status === 429
        ? 'Google Business Profile API rate limit reached temporarily.'
        : 'Google Business Profile Reviews API is temporarily unavailable.'
    )
  }

  const payload = (await reviewsResponse.json().catch(() => ({}))) as {
    reviews?: RawGoogleReview[]
    averageRating?: number
    totalReviewCount?: number
  }

  const reviews = Array.isArray(payload.reviews)
    ? payload.reviews.slice(0, 6).map(mapRawReview)
    : []
  const totalReviewCount =
    typeof payload.totalReviewCount === 'number'
      ? payload.totalReviewCount
      : reviews.length === 0
        ? 0
        : null
  const averageRating =
    typeof payload.averageRating === 'number' ? Number(payload.averageRating) : null

  const now = Date.now()
  return {
    status: reviews.length > 0 ? 'ok' : 'empty',
    reviews,
    averageRating,
    totalReviewCount,
    locationName: locationMeta.title || 'Great Popular Band',
    googleReviewUrl: cfg.explicitReviewUrl || locationMeta.reviewUrl,
    lastSyncedAt: new Date(now).toISOString(),
    nextRefreshAt: new Date(now + ttlMs).toISOString(),
    isStale: false,
    missingEnvVars: cfg.accountId ? [] : ['GOOGLE_GBP_ACCOUNT_ID'],
  }
}

export function invalidateGoogleReviewsCache(): void {
  const state = getCacheState()
  state.expiresAt = 0
}

export async function getGoogleBusinessReviews(options?: {
  forceRefresh?: boolean
}): Promise<ServerGoogleReviewsDiagnostics> {
  const cfg = getGoogleReviewsEnvConfig()
  const state = getCacheState()

  if (!cfg.canAttemptFetch) {
    return {
      status: 'unconfigured',
      reviews: [],
      averageRating: null,
      totalReviewCount: null,
      locationName: null,
      googleReviewUrl: cfg.explicitReviewUrl,
      lastSyncedAt: null,
      nextRefreshAt: null,
      isStale: false,
      missingEnvVars: cfg.missingEnvVars,
      errorCode: 'missing_credentials',
      errorMessage:
        'Google Business Profile API credentials and verified location ID are not configured yet.',
    }
  }

  const now = Date.now()
  const forceRequested = Boolean(options?.forceRefresh)
  const canHonorForce =
    forceRequested && now - state.lastManualRefreshAt >= MANUAL_REFRESH_COOLDOWN_MS

  if (!state.snapshot) {
    const disk = await readDiskSnapshot()
    if (disk) {
      state.snapshot = disk
      // Refresh on first cold load if expired or older than TTL
      const syncedMs = disk.lastSyncedAt ? Date.parse(disk.lastSyncedAt) : 0
      state.expiresAt = syncedMs ? syncedMs + getCacheTtlMs() : 0
    }
  }

  if (
    !canHonorForce &&
    state.snapshot &&
    now < state.expiresAt &&
    (state.snapshot.status === 'ok' || state.snapshot.status === 'empty')
  ) {
    return state.snapshot
  }

  if (forceRequested && !canHonorForce && state.snapshot) {
    return state.snapshot
  }

  if (state.inFlight) {
    return state.inFlight
  }

  if (canHonorForce) {
    state.lastManualRefreshAt = now
  }

  state.inFlight = (async () => {
    try {
      const fresh = await fetchFromOfficialGoogleApi()
      state.snapshot = fresh
      state.expiresAt = Date.now() + getCacheTtlMs()
      if (fresh.status === 'ok' || fresh.status === 'empty') {
        await writeDiskSnapshot(fresh)
      }
      return fresh
    } catch (error) {
      const apiErr =
        error instanceof GoogleReviewsApiError
          ? error
          : new GoogleReviewsApiError(
              'service_error',
              'unexpected_error',
              'Google Business Profile reviews could not be loaded right now.'
            )

      console.error(`[googleReviews] ${apiErr.kind} (${apiErr.code}): ${apiErr.message}`)

      const fallbackSnapshot = state.snapshot || (await readDiskSnapshot())
      state.expiresAt = Date.now() + ERROR_RETRY_BACKOFF_MS

      if (fallbackSnapshot && fallbackSnapshot.reviews.length > 0) {
        const staleResult: ServerGoogleReviewsDiagnostics = {
          ...fallbackSnapshot,
          googleReviewUrl: cfg.explicitReviewUrl || fallbackSnapshot.googleReviewUrl,
          isStale: true,
          staleReason: apiErr.kind,
          nextRefreshAt: new Date(state.expiresAt).toISOString(),
          errorCode: apiErr.code,
          errorMessage:
            'Showing most recently cached Google reviews while Google refreshes.',
        }
        state.snapshot = staleResult
        return staleResult
      }

      return {
        status: apiErr.kind,
        reviews: [],
        averageRating: null,
        totalReviewCount: null,
        locationName: null,
        googleReviewUrl: cfg.explicitReviewUrl,
        lastSyncedAt: null,
        nextRefreshAt: new Date(state.expiresAt).toISOString(),
        isStale: false,
        missingEnvVars: cfg.accountId ? [] : ['GOOGLE_GBP_ACCOUNT_ID'],
        errorCode: apiErr.code,
        errorMessage: apiErr.message,
      }
    } finally {
      state.inFlight = null
    }
  })()

  return state.inFlight
}

export function toPublicGoogleReviewsPayload(
  diag: ServerGoogleReviewsDiagnostics
): PublicGoogleReviewsPayload {
  return {
    status: diag.status,
    reviews: diag.reviews,
    averageRating: diag.averageRating,
    totalReviewCount: diag.totalReviewCount,
    locationName: diag.locationName,
    googleReviewUrl: diag.googleReviewUrl,
    lastSyncedAt: diag.lastSyncedAt,
    isStale: diag.isStale,
    ...(diag.staleReason ? { staleReason: diag.staleReason } : {}),
    ...(diag.errorMessage ? { errorMessage: diag.errorMessage } : {}),
  }
}

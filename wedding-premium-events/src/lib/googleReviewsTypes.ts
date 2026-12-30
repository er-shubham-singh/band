export type GoogleReviewsStatus =
  | 'ok'
  | 'empty'
  | 'unconfigured'
  | 'auth_error'
  | 'service_error'

export interface GoogleReviewReply {
  comment: string
  updateTime: string | null
}

export interface GoogleReviewItem {
  id: string
  reviewerName: string
  profilePhotoUrl: string | null
  starRating: number
  comment: string
  createTime: string | null
  updateTime: string | null
  reply: GoogleReviewReply | null
}

export interface PublicGoogleReviewsPayload {
  status: GoogleReviewsStatus
  reviews: GoogleReviewItem[]
  averageRating: number | null
  totalReviewCount: number | null
  locationName: string | null
  googleReviewUrl: string | null
  lastSyncedAt: string | null
  isStale: boolean
  staleReason?: 'auth_error' | 'service_error'
  errorMessage?: string
}

export interface ServerGoogleReviewsDiagnostics extends PublicGoogleReviewsPayload {
  missingEnvVars: string[]
  nextRefreshAt: string | null
  errorCode?: string
}

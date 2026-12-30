'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { FiExternalLink, FiRefreshCw, FiStar } from 'react-icons/fi'
import type {
  GoogleReviewItem,
  PublicGoogleReviewsPayload,
} from '@/lib/googleReviewsTypes'

const REVIEW_PREVIEW_LIMIT = 180

function GoogleLogoMark({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  )
}

function StarRow({
  rating,
  sizeClass = 'h-4 w-4',
}: {
  rating: number
  sizeClass?: string
}) {
  const rounded = Math.round(rating)
  return (
    <div
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={`${rating.toFixed(1).replace(/\.0$/, '')} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= rounded
        return (
          <FiStar
            key={star}
            className={sizeClass}
            style={{
              color: filled ? '#d4941a' : 'rgba(184, 147, 63, 0.35)',
              fill: filled ? '#f4b400' : 'transparent',
            }}
          />
        )
      })}
    </div>
  )
}

function formatReviewDate(isoDate: string | null): string {
  if (!isoDate) return ''
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return ''
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed)
}

function getReviewerInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'G'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function truncateComment(text: string): string {
  if (text.length <= REVIEW_PREVIEW_LIMIT) return text
  const slice = text.slice(0, REVIEW_PREVIEW_LIMIT)
  const lastSpace = slice.lastIndexOf(' ')
  const clean = lastSpace > 120 ? slice.slice(0, lastSpace) : slice
  return `${clean.trimEnd()}…`
}

function GoogleReviewCard({ review }: { review: GoogleReviewItem }) {
  const [expanded, setExpanded] = useState(false)
  const [imgFailed, setImgFailed] = useState(false)
  const isLong = review.comment.length > REVIEW_PREVIEW_LIMIT
  const displayDate = formatReviewDate(review.updateTime || review.createTime)
  const displayedComment =
    !isLong || expanded ? review.comment : truncateComment(review.comment)

  return (
    <article className="card-royal p-6 flex flex-col gap-4 h-full">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {review.profilePhotoUrl && !imgFailed ? (
            <Image
              src={review.profilePhotoUrl}
              alt={review.reviewerName}
              width={44}
              height={44}
              unoptimized
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-11 w-11 rounded-full object-cover flex-shrink-0 border"
              style={{ borderColor: 'rgba(184, 147, 63, 0.3)' }}
            />
          ) : (
            <div
              aria-hidden="true"
              className="h-11 w-11 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold"
              style={{
                background: 'linear-gradient(135deg, #9b1c1c, #7f1d1d)',
                color: '#f5e8c8',
                border: '1px solid rgba(184, 147, 63, 0.45)',
              }}
            >
              {getReviewerInitials(review.reviewerName)}
            </div>
          )}

          <div className="min-w-0">
            <h3
              className="text-base font-bold truncate m-0"
              style={{
                color: 'var(--maroon)',
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
              }}
            >
              {review.reviewerName}
            </h3>
            {displayDate && (
              <p
                className="text-xs mt-0.5 mb-0"
                style={{ color: 'rgba(92, 58, 42, 0.72)' }}
              >
                {displayDate}
              </p>
            )}
          </div>
        </div>

        <span
          className="inline-flex items-center justify-center h-7 w-7 rounded-full flex-shrink-0 bg-white border"
          style={{ borderColor: 'rgba(184, 147, 63, 0.22)' }}
          title="Google Review"
        >
          <GoogleLogoMark className="h-4 w-4" />
        </span>
      </div>

      <StarRow rating={review.starRating} />

      <div className="flex-1">
        {review.comment ? (
          <div>
            <p
              className="text-sm leading-7 m-0 break-words"
              style={{ color: 'var(--text-mid)' }}
            >
              {displayedComment}
            </p>
            {isLong && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="mt-2 inline-flex items-center text-xs font-semibold underline decoration-[#b8933f]/70 underline-offset-4 transition-colors hover:text-[#9b1c1c]"
                style={{ color: 'var(--crimson)' }}
              >
                {expanded ? 'Show Less' : 'Read More'}
              </button>
            )}
          </div>
        ) : (
          <p
            className="text-sm italic m-0"
            style={{ color: 'rgba(92, 58, 42, 0.72)' }}
          >
            Rated {review.starRating} out of 5 stars on Google.
          </p>
        )}
      </div>

      {review.reply?.comment && (
        <div
          className="rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
          style={{
            background: 'var(--ivory)',
            borderLeft: '2px solid var(--gold)',
            color: 'var(--text-mid)',
          }}
        >
          <span className="font-semibold" style={{ color: 'var(--maroon)' }}>
            Response from Great Popular Band:{' '}
          </span>
          {review.reply.comment}
        </div>
      )}
    </article>
  )
}

function LoadingSkeletonGrid() {
  return (
    <div
      className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
      aria-busy="true"
      aria-label="Loading Google reviews"
    >
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="card-royal p-6 flex flex-col gap-4 animate-pulse"
        >
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-full bg-[#f5e8c8]/70" />
            <div className="space-y-2 flex-1">
              <div className="h-4 w-32 rounded bg-[#f5e8c8]/70" />
              <div className="h-3 w-20 rounded bg-[#f5ede0]" />
            </div>
          </div>
          <div className="h-4 w-24 rounded bg-[#f5e8c8]/70" />
          <div className="space-y-2">
            <div className="h-3.5 w-full rounded bg-[#f5ede0]" />
            <div className="h-3.5 w-11/12 rounded bg-[#f5ede0]" />
            <div className="h-3.5 w-4/5 rounded bg-[#f5ede0]" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function GoogleReviewsSection({
  initialData,
}: {
  initialData?: PublicGoogleReviewsPayload | null
}) {
  const [data, setData] = useState<PublicGoogleReviewsPayload | null>(
    initialData ?? null
  )
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRetryRefresh = async () => {
    if (isRefreshing) return
    setIsRefreshing(true)
    try {
      const res = await fetch('/api/google-reviews?refresh=1', {
        cache: 'no-store',
      })
      const json = (await res.json().catch(() => null)) as PublicGoogleReviewsPayload | null
      if (json && json.status) {
        setData(json)
      }
    } catch {
      // Keep existing state cleanly on network error
    } finally {
      setIsRefreshing(false)
    }
  }

  const visibleReviews = (data?.reviews || []).slice(0, 6)
  const hasLiveReviews = data?.status === 'ok' && visibleReviews.length > 0

  return (
    <section
      id="google-reviews"
      aria-labelledby="google-reviews-heading"
      className="w-full py-16 sm:py-24"
      style={{
        background: 'var(--gold-pale)',
        borderTop: '1px solid rgba(184, 147, 63, 0.16)',
        borderBottom: '1px solid rgba(184, 147, 63, 0.16)',
      }}
    >
      <div className="section-frame">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center gap-2 mb-2">
            <GoogleLogoMark className="h-4 w-4" />
            <span className="section-label">GOOGLE BUSINESS REVIEWS</span>
          </div>
          <h2
            id="google-reviews-heading"
            className="mt-2 text-3xl sm:text-4xl font-bold"
            style={{
              fontFamily: 'var(--font-playfair), Playfair Display, serif',
              color: 'var(--maroon)',
            }}
          >
            What Our Customers Say
          </h2>
          <div className="gold-divider w-24 mx-auto mt-5" />
        </div>

        {/* Loading state */}
        {(!data || isRefreshing) && !hasLiveReviews ? (
          <LoadingSkeletonGrid />
        ) : hasLiveReviews ? (
          <>
            {/* Aggregate summary card (only populated from genuine Google API/cached data) */}
            <div
              className="card-royal px-6 py-5 sm:px-8 sm:py-6 mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5"
              style={{ background: 'white' }}
            >
              <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                <div
                  className="h-12 w-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{
                    background: 'var(--ivory)',
                    border: '1px solid rgba(184, 147, 63, 0.25)',
                  }}
                >
                  <GoogleLogoMark className="h-6 w-6" />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    {typeof data.averageRating === 'number' && (
                      <span
                        className="text-2xl sm:text-3xl font-bold"
                        style={{
                          fontFamily: 'var(--font-playfair), Playfair Display, serif',
                          color: 'var(--maroon)',
                        }}
                      >
                        {data.averageRating.toFixed(1)}
                      </span>
                    )}
                    {typeof data.averageRating === 'number' && (
                      <StarRow rating={data.averageRating} sizeClass="h-5 w-5" />
                    )}
                  </div>

                  <p className="text-sm mt-1 mb-0" style={{ color: 'var(--text-mid)' }}>
                    {typeof data.totalReviewCount === 'number'
                      ? `Based on ${data.totalReviewCount.toLocaleString('en-IN')} Google ${
                          data.totalReviewCount === 1 ? 'review' : 'reviews'
                        }`
                      : 'Verified Google Business Profile reviews'}
                    {data.locationName ? ` · ${data.locationName}` : ''}
                  </p>

                  {data.isStale && (
                    <p
                      className="text-xs mt-1 mb-0"
                      style={{ color: 'rgba(92, 58, 42, 0.78)' }}
                    >
                      Showing most recently cached Google reviews while Google refreshes.
                    </p>
                  )}
                </div>
              </div>

              {data.googleReviewUrl && (
                <a
                  href={data.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline gap-2 whitespace-nowrap self-start md:self-center"
                >
                  View All Reviews on Google
                  <FiExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>

            {/* Latest 6 Google Reviews */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleReviews.map((review) => (
                <GoogleReviewCard key={review.id} review={review} />
              ))}
            </div>

            {/* Bottom attribution + CTA */}
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
              {data.googleReviewUrl && (
                <a
                  href={data.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold gap-2"
                >
                  View All Reviews on Google
                  <FiExternalLink className="h-4 w-4" />
                </a>
              )}
              <span
                className="inline-flex items-center gap-2 text-xs font-medium"
                style={{ color: 'rgba(92, 58, 42, 0.72)' }}
              >
                <GoogleLogoMark className="h-3.5 w-3.5" />
                Reviews powered by Google Business Profile
              </span>
            </div>
          </>
        ) : (
          /* Honest, non-fabricating fallback states for empty / unconfigured / auth_error / service_error */
          <div className="card-royal max-w-3xl mx-auto p-6 sm:p-8 text-center">
            <div className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-full mb-4 bg-[#fdf8f1] border border-[#b8933f]/25">
              <GoogleLogoMark className="h-4 w-4" />
              <span
                className="text-xs font-semibold tracking-wide"
                style={{ color: 'var(--maroon)' }}
              >
                Google Business Profile
              </span>
            </div>

            {data?.status === 'empty' ? (
              <>
                <h3
                  className="text-xl font-bold m-0"
                  style={{
                    color: 'var(--maroon)',
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                  }}
                >
                  No Google Reviews Published Yet
                </h3>
                <p
                  className="text-sm sm:text-base mt-3 mb-0 leading-relaxed"
                  style={{ color: 'var(--text-mid)' }}
                >
                  Verified Google Business Profile reviews from couples and families will
                  appear here automatically as soon as they are published on Google.
                </p>
              </>
            ) : data?.status === 'unconfigured' ? (
              <>
                <h3
                  className="text-xl font-bold m-0"
                  style={{
                    color: 'var(--maroon)',
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                  }}
                >
                  Verified Google Reviews Connecting Soon
                </h3>
                <p
                  className="text-sm sm:text-base mt-3 mb-0 leading-relaxed"
                  style={{ color: 'var(--text-mid)' }}
                >
                  Live customer ratings and reviews from our verified Google Business
                  Profile will display here automatically once official Google Business
                  Profile API access and location credentials are connected.
                </p>
              </>
            ) : (
              <>
                <h3
                  className="text-xl font-bold m-0"
                  style={{
                    color: 'var(--maroon)',
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                  }}
                >
                  Google Reviews Temporarily Unavailable
                </h3>
                <p
                  className="text-sm sm:text-base mt-3 mb-0 leading-relaxed"
                  style={{ color: 'var(--text-mid)' }}
                >
                  {data?.status === 'auth_error'
                    ? 'Our Google Business Profile connection is awaiting re-authorization. Genuine reviews will reappear automatically once verified.'
                    : 'Unable to load live Google reviews right now due to a temporary service interruption. Please check back shortly.'}
                </p>
              </>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {(data?.status === 'auth_error' || data?.status === 'service_error') && (
                <button
                  type="button"
                  onClick={handleRetryRefresh}
                  disabled={isRefreshing}
                  className="btn-outline gap-2 disabled:opacity-60"
                >
                  <FiRefreshCw
                    className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
                  />
                  {isRefreshing ? 'Checking...' : 'Try Again'}
                </button>
              )}

              {data?.googleReviewUrl && (
                <a
                  href={data.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold gap-2"
                >
                  View All Reviews on Google
                  <FiExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

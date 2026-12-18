import type React from 'react'
import {
  getBackendApiUrl,
  isBackendConfiguredForRuntime,
  resolveMediaUrl,
} from './api'

export interface FocalPoint {
  x: number
  y: number
}

export interface WebsiteImageSnapshot {
  imageName?: string
  desktopImageUrl: string
  mobileImageUrl?: string
  altText?: string
  caption?: string
  width?: number | null
  height?: number | null
  format?: string
  objectFit?: 'cover' | 'contain' | 'fill' | 'scale-down' | 'none'
  objectPosition?: string
  focalPoint?: FocalPoint
}

export interface WebsiteImageHistoryEntry extends WebsiteImageSnapshot {
  versionId: string
  replacedAt: string
  replacedBy?: string | null
  replacedByName?: string
  note?: string
}

export interface WebsiteImageRecord extends WebsiteImageSnapshot {
  _id: string
  imageKey: string
  imageName: string
  pageName:
    | 'Homepage'
    | 'About Us'
    | 'Services'
    | 'Gallery'
    | 'Testimonials'
    | 'Contact'
    | 'Other Pages'
  sectionName: string
  previewPath?: string
  imageType: string
  status: 'published' | 'draft_pending' | 'archived'
  draft?: (WebsiteImageSnapshot & {
    stagedAt?: string
    stagedByName?: string
  }) | null
  history?: WebsiteImageHistoryEntry[]
  lastPublishedAt?: string
  updatedByName?: string
  createdAt?: string
  updatedAt?: string
}

export interface PublicWebsiteImageEntry {
  imageKey: string
  desktopImageUrl: string
  mobileImageUrl?: string
  altText?: string
  caption?: string
  width?: number | null
  height?: number | null
  objectFit?: 'cover' | 'contain' | 'fill' | 'scale-down' | 'none'
  objectPosition?: string
  focalPoint?: FocalPoint
  lastPublishedAt?: string
}

export type WebsiteImageMap = Record<string, PublicWebsiteImageEntry>

export function computeObjectPosition(entry?: Partial<PublicWebsiteImageEntry>): string {
  if (!entry) return 'center center'
  if (entry.focalPoint && (entry.focalPoint.x !== 50 || entry.focalPoint.y !== 50)) {
    return `${entry.focalPoint.x}% ${entry.focalPoint.y}%`
  }
  return entry.objectPosition || 'center center'
}

export function resolveWebsiteImage(
  map: WebsiteImageMap | undefined,
  imageKey: string,
  fallbackUrl: string,
  fallbackAlt = ''
): {
  desktopUrl: string
  mobileUrl: string
  alt: string
  caption: string
  objectFit: 'cover' | 'contain' | 'fill' | 'scale-down' | 'none'
  objectPosition: string
  imgStyle: React.CSSProperties
} {
  const entry = map?.[imageKey]
  const desktopUrl = resolveMediaUrl(entry?.desktopImageUrl || fallbackUrl)
  const mobileRaw = entry?.mobileImageUrl?.trim()
  const mobileUrl = mobileRaw ? resolveMediaUrl(mobileRaw) : ''
  const alt = entry?.altText || fallbackAlt
  const caption = entry?.caption || ''
  const objectFit = entry?.objectFit || 'cover'
  const objectPosition = computeObjectPosition(entry)

  return {
    desktopUrl,
    mobileUrl,
    alt,
    caption,
    objectFit,
    objectPosition,
    imgStyle: {
      objectFit,
      objectPosition,
    },
  }
}

export async function fetchPublicWebsiteImages(): Promise<WebsiteImageMap> {
  if (!isBackendConfiguredForRuntime()) {
    return {}
  }
  try {
    const res = await fetch(`${getBackendApiUrl()}/api/public/website-images`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!res.ok) return {}
    const json = await res.json()
    return (json?.data?.images as WebsiteImageMap) || {}
  } catch (error) {
    console.error(
      '[fetchPublicWebsiteImages] Failed:',
      error instanceof Error ? error.message : error
    )
    return {}
  }
}

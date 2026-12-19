import type React from 'react'
import { resolveMediaUrl } from './api'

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

const LEGACY_SEEDED_ALTS = new Set([
  "India's Premier Wedding Baraat Entertainment by Great Popular Band",
  'Royal Baggi Entrances and decorated horses',
  'Energetic Punjabi Dhol performers at a wedding baraat',
  'DJ On Wheels mobile wedding procession setup',
  'Decorated vintage car for groom wedding entry',
  'Dhol performance',
  'Wedding Band Teams',
  'Punjabi Dhol',
  'DJ On Wheels',
  'Vintage Cars',
  'Royal Baggi & Horses',
  'Umbrella Lights',
  'Special Effects',
  'Relationship Managers',
  'Romantic reception lounge',
  'Wedding team',
  'Great Popular Band wedding team performing in Dehradun',
])

function isLegacyGenericAlt(alt?: string): boolean {
  if (!alt) return true
  const trimmed = alt.trim()
  if (!trimmed) return true
  return LEGACY_SEEDED_ALTS.has(trimmed) || /^Band celebration \d+$/i.test(trimmed)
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
  const rawDesktop = entry?.desktopImageUrl?.trim()
  const useFallbackUrl = !rawDesktop || rawDesktop.includes('cdn.corenexis.com')
  const desktopUrl = resolveMediaUrl(useFallbackUrl ? fallbackUrl : rawDesktop)
  const mobileRaw = entry?.mobileImageUrl?.trim()
  const mobileUrl =
    mobileRaw && !mobileRaw.includes('cdn.corenexis.com')
      ? resolveMediaUrl(mobileRaw)
      : ''
  const alt =
    fallbackAlt && isLegacyGenericAlt(entry?.altText)
      ? fallbackAlt
      : entry?.altText || fallbackAlt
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

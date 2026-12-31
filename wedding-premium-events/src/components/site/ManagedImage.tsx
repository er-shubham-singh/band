'use client'

import React from 'react'
import { getImageProps } from 'next/image'
import { useWebsiteImage } from './WebsiteImagesContext'
import {
  isOptimizableImageSrc,
  resolveFallbackDimensions,
} from '@/lib/bandImageDimensions'

interface ManagedImageProps {
  imageKey: string
  fallbackSrc: string
  fallbackAlt: string
  defaultObjectPosition?: string
  className?: string
  style?: React.CSSProperties
  loading?: 'lazy' | 'eager'
  fetchPriority?: 'high' | 'low' | 'auto'
  priority?: boolean
  sizes?: string
  quality?: number
  width?: number
  height?: number
}

export default function ManagedImage({
  imageKey,
  fallbackSrc,
  fallbackAlt,
  defaultObjectPosition,
  className,
  style,
  loading,
  fetchPriority,
  priority = false,
  sizes = '100vw',
  quality = 75,
  width,
  height,
}: ManagedImageProps) {
  const resolved = useWebsiteImage(imageKey, fallbackSrc, fallbackAlt)
  const effectiveObjectPosition =
    resolved.objectPosition === 'center center' && defaultObjectPosition
      ? defaultObjectPosition
      : resolved.objectPosition

  const dims = resolveFallbackDimensions(
    resolved.desktopUrl || fallbackSrc,
    width,
    height
  )
  const effectiveLoading = priority ? undefined : loading || 'lazy'
  const effectiveFetchPriority = priority ? 'high' : fetchPriority
  const mergedStyle: React.CSSProperties = {
    ...resolved.imgStyle,
    objectPosition: effectiveObjectPosition,
    ...style,
  }

  const canOptimizeDesktop = isOptimizableImageSrc(resolved.desktopUrl)
  const canOptimizeMobile =
    Boolean(resolved.mobileUrl) && isOptimizableImageSrc(resolved.mobileUrl)

  const desktopProps = canOptimizeDesktop
    ? getImageProps({
        src: resolved.desktopUrl,
        alt: resolved.alt,
        width: dims.width,
        height: dims.height,
        sizes,
        quality,
        priority,
        ...(effectiveLoading ? { loading: effectiveLoading } : {}),
        className,
        style: mergedStyle,
      }).props
    : {
        src: resolved.desktopUrl,
        alt: resolved.alt,
        width: dims.width,
        height: dims.height,
        className,
        loading: priority ? 'eager' : loading || 'lazy',
        style: mergedStyle,
      }

  const mobileSrcSet = resolved.mobileUrl
    ? canOptimizeMobile
      ? getImageProps({
          src: resolved.mobileUrl,
          alt: resolved.alt,
          width: dims.width,
          height: dims.height,
          sizes,
          quality,
          priority,
        }).props.srcSet || resolved.mobileUrl
      : resolved.mobileUrl
    : null

  return (
    <picture className="contents">
      {mobileSrcSet && (
        <source media="(max-width: 767px)" srcSet={mobileSrcSet} />
      )}
      <img
        {...desktopProps}
        alt={desktopProps.alt || resolved.alt || ''}
        fetchPriority={effectiveFetchPriority}
        decoding={priority || loading === 'eager' ? 'sync' : 'async'}
      />
    </picture>
  )
}

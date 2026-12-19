'use client'

import React from 'react'
import { useWebsiteImage } from './WebsiteImagesContext'

interface ManagedImageProps {
  imageKey: string
  fallbackSrc: string
  fallbackAlt: string
  defaultObjectPosition?: string
  className?: string
  style?: React.CSSProperties
  loading?: 'lazy' | 'eager'
  fetchPriority?: 'high' | 'low' | 'auto'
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
  width,
  height,
}: ManagedImageProps) {
  const resolved = useWebsiteImage(imageKey, fallbackSrc, fallbackAlt)
  const effectiveObjectPosition =
    resolved.objectPosition === 'center center' && defaultObjectPosition
      ? defaultObjectPosition
      : resolved.objectPosition

  return (
    <picture className="contents">
      {resolved.mobileUrl && (
        <source media="(max-width: 767px)" srcSet={resolved.mobileUrl} />
      )}
      <img
        src={resolved.desktopUrl}
        alt={resolved.alt}
        className={className}
        loading={loading}
        fetchPriority={fetchPriority}
        width={width}
        height={height}
        decoding={loading === 'lazy' ? 'async' : 'sync'}
        style={{
          ...resolved.imgStyle,
          objectPosition: effectiveObjectPosition,
          ...style,
        }}
      />
    </picture>
  )
}

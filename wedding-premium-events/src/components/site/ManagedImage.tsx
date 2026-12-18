'use client'

import React from 'react'
import { useWebsiteImage } from './WebsiteImagesContext'

interface ManagedImageProps {
  imageKey: string
  fallbackSrc: string
  fallbackAlt: string
  className?: string
  style?: React.CSSProperties
  loading?: 'lazy' | 'eager'
}

export default function ManagedImage({
  imageKey,
  fallbackSrc,
  fallbackAlt,
  className,
  style,
  loading,
}: ManagedImageProps) {
  const resolved = useWebsiteImage(imageKey, fallbackSrc, fallbackAlt)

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
        style={{
          ...resolved.imgStyle,
          ...style,
        }}
      />
    </picture>
  )
}

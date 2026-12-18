'use client'

import React, { createContext, useContext } from 'react'
import { resolveWebsiteImage, type WebsiteImageMap } from '@/lib/websiteImages'

const WebsiteImagesContext = createContext<WebsiteImageMap>({})

export function WebsiteImagesProvider({
  initialImages,
  children,
}: {
  initialImages: WebsiteImageMap
  children: React.ReactNode
}) {
  return (
    <WebsiteImagesContext.Provider value={initialImages}>
      {children}
    </WebsiteImagesContext.Provider>
  )
}

export function useWebsiteImages(): WebsiteImageMap {
  return useContext(WebsiteImagesContext)
}

export function useWebsiteImage(
  imageKey: string,
  fallbackUrl: string,
  fallbackAlt = ''
) {
  const images = useWebsiteImages()
  return resolveWebsiteImage(images, imageKey, fallbackUrl, fallbackAlt)
}

import type { Metadata } from 'next'
import GalleryView from '@/components/site/GalleryView'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Celebration Gallery',
  description:
    'Browse photos and highlight videos from grand Indian wedding Baraats, live band processions, royal baggis, and celebrations by Great Popular Band.',
  alternates: { canonical: '/gallery' },
}

export default function GalleryPage() {
  return <GalleryView />
}

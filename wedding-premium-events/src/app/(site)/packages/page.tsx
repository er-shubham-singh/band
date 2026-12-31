import type { Metadata } from 'next'
import PackagesView from '@/components/site/PackagesView'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Wedding Packages',
  description:
    'Explore Band Team packages (Spark, Thunder, Grand Fest) and DJ on Wheels packages (Essential, Elite, Supreme) by Great Popular Band.',
  alternates: { canonical: '/packages' },
}

export default function PackagesPage() {
  return <PackagesView />
}

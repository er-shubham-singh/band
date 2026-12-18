import type { Metadata } from 'next'
import ServicesView from '@/components/site/ServicesView'

export const metadata: Metadata = {
  title: 'Wedding Services',
  description:
    'Explore wedding band teams, Punjabi Dhol, DJ on Wheels, vintage cars, royal baggi & horses, umbrella lights, and special effects by Great Popular Band.',
  alternates: { canonical: '/services' },
}

export default function ServicesPage() {
  return <ServicesView />
}

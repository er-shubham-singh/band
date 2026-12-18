import type { Metadata } from 'next'
import HomeView from '@/components/site/HomeView'

export const metadata: Metadata = {
  title: 'Great Popular Band | Wedding & Event Management',
  description:
    'Trusted wedding Baraat entertainment since 1990 — Punjabi Dhol, Wedding Band Teams, DJ on Wheels, Vintage Cars, Royal Baggis, and spectacular special effects.',
  alternates: {
    canonical: '/',
  },
}

export default function HomePage() {
  return <HomeView />
}

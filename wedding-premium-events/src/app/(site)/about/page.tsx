import type { Metadata } from 'next'
import AboutView from '@/components/site/AboutView'

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Established in 1990, Great Popular Band brings over 35 years of royal Indian wedding Baraat music, Punjabi Dhol, DJ on Wheels, and celebration expertise.',
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return <AboutView />
}

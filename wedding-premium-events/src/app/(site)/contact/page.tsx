import type { Metadata } from 'next'
import ContactView from '@/components/site/ContactView'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Contact & Booking Inquiry',
  description:
    'Book Great Popular Band for your wedding Baraat, Punjabi Dhol, DJ on Wheels, vintage car, or royal baggi procession. Serving Pan India.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return <ContactView />
}

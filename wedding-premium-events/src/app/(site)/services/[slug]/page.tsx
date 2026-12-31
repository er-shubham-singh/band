import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FiArrowLeft, FiArrowRight, FiCheck, FiMapPin, FiPhone } from 'react-icons/fi'
import CTASection from '@/components/site/CTASection'
import DjOnWheelsLandingView from '@/components/site/DjOnWheelsLandingView'
import ManagedImage from '@/components/site/ManagedImage'
import PunjabiDholLandingView from '@/components/site/PunjabiDholLandingView'
import RelationshipManagerLandingView from '@/components/site/RelationshipManagerLandingView'
import RoyalBaggiLandingView from '@/components/site/RoyalBaggiLandingView'
import SpecialEffectsLandingView from '@/components/site/SpecialEffectsLandingView'
import UmbrellaLightsLandingView from '@/components/site/UmbrellaLightsLandingView'
import VintageCarLandingView from '@/components/site/VintageCarLandingView'
import { djOnWheelsFaqs } from '@/data/djOnWheelsDehradun'
import { dholFaqs } from '@/data/punjabiDholDehradun'
import { relationshipManagerFaqs } from '@/data/relationshipManagerDehradun'
import { royalBaggiFaqs } from '@/data/royalBaggiDehradun'
import services, { getServiceBySlug } from '@/data/services'
import { specialEffectsFaqs } from '@/data/specialEffectsDehradun'
import { umbrellaLightsFaqs } from '@/data/umbrellaLightsDehradun'
import { vintageCarFaqs } from '@/data/vintageCarDehradun'
import { getSiteUrl } from '@/lib/api'
import { fetchPublicWebsiteImages } from '@/lib/serverPublic'
import { resolveWebsiteImage } from '@/lib/websiteImages'

export const revalidate = 300

interface EnhancedServiceSeoConfig {
  canonicalPath: string
  seoTitle: string
  seoDescription: string
  keywords: string[]
  imageKey: string
  fallbackImage: string
  fallbackAlt: string
  breadcrumbName: string
  serviceName: string
  serviceType: string
  schemaDescription: string
  faqs: Array<{ question: string; answer: string }>
}

const ENHANCED_SERVICE_SEO: Record<string, EnhancedServiceSeoConfig> = {
  'punjabi-dhol-nagada': {
    canonicalPath: '/services/punjabi-dhol-nagada',
    seoTitle: 'Punjabi Dhol & Nagada in Dehradun | Wedding Baraat Dhol',
    seoDescription:
      'Book Punjabi Dhol and Nagada players in Dehradun for your baraat. Great Popular Band: 35+ years, 5000+ weddings. Custom packages. Call or WhatsApp now.',
    keywords: [
      'Punjabi dhol in Dehradun',
      'dhol and nagada in Dehradun',
      'dhol players for wedding in Dehradun',
      'baraat dhol in Dehradun',
      'dhol for wedding in Dehradun',
      'Great Popular Band',
    ],
    imageKey: 'services.punjabi-dhol',
    fallbackImage: '/band/one.jpg',
    fallbackAlt: 'Punjabi dhol players performing at a baraat in Dehradun',
    breadcrumbName: 'Punjabi Dhol & Nagada',
    serviceName: 'Punjabi Dhol and Nagada in Dehradun',
    serviceType: 'Wedding dhol and nagada players for baraat',
    schemaDescription:
      'Great Popular Band provides high-energy Punjabi Dhol and Nagada players for wedding baraats, groom entries and processions in Dehradun, Rishikesh, Haridwar, Roorkee and Mussoorie.',
    faqs: dholFaqs,
  },
  'dj-on-wheels-in-dehradun': {
    canonicalPath: '/services/dj-on-wheels-in-dehradun',
    seoTitle: 'DJ on Wheels in Dehradun | Wedding Baraat DJ Setup',
    seoDescription:
      'Book DJ on Wheels in Dehradun for your wedding baraat. Premium sound, lights and effects. Great Popular Band: 35+ years, 5000+ weddings. Get a free quote.',
    keywords: [
      'DJ on Wheels in Dehradun',
      'wedding DJ on Wheels in Dehradun',
      'baraat DJ in Dehradun',
      'mobile DJ for wedding in Dehradun',
      'DJ on Wheels price in Dehradun',
      'Great Popular Band',
    ],
    imageKey: 'gallery.band.41',
    fallbackImage: '/band/forty-one.jpg',
    fallbackAlt: 'DJ on Wheels vehicle with sound and lights in a Dehradun wedding baraat',
    breadcrumbName: 'DJ on Wheels',
    serviceName: 'DJ on Wheels in Dehradun',
    serviceType: 'Mobile DJ for wedding baraat',
    schemaDescription:
      'Great Popular Band provides DJ on Wheels in Dehradun with premium sound, lighting and special effects for wedding baraats and processions in Dehradun, Rishikesh, Haridwar, Roorkee and Mussoorie.',
    faqs: djOnWheelsFaqs,
  },
  'vintage-cars': {
    canonicalPath: '/services/vintage-cars',
    seoTitle: 'Vintage Car for Wedding in Dehradun | Groom Entry Car',
    seoDescription:
      'Book a decorated vintage car for your wedding in Dehradun. Classic styling, floral decor and a royal groom entry. Great Popular Band, 35+ years. Get a quote.',
    keywords: [
      'vintage car for wedding in Dehradun',
      'vintage car on rent for wedding in Dehradun',
      'decorated car for groom entry in Dehradun',
      'vintage car for baraat in Dehradun',
      'wedding car rental in Dehradun',
      'Great Popular Band',
    ],
    imageKey: 'services.vintage-cars',
    fallbackImage: '/band/seven.jpg',
    fallbackAlt: 'Decorated vintage car for groom entry at a wedding in Dehradun',
    breadcrumbName: 'Vintage Cars',
    serviceName: 'Vintage Car for Wedding in Dehradun',
    serviceType: 'Decorated vintage and luxury cars for groom entry',
    schemaDescription:
      'Great Popular Band provides beautifully decorated vintage and luxury cars for groom entries and wedding arrivals in Dehradun, Rishikesh, Haridwar, Roorkee and Mussoorie.',
    faqs: vintageCarFaqs,
  },
  'royal-baggi-ghodi': {
    canonicalPath: '/services/royal-baggi-ghodi',
    seoTitle: 'Royal Baggi & Ghodi for Wedding in Dehradun | Groom Entry',
    seoDescription:
      'Book a royal baggi and decorated ghodi for your wedding in Dehradun. Grand groom entry with band and dhol. Great Popular Band, 35+ years. Get a free quote.',
    keywords: [
      'baggi and ghodi for wedding in Dehradun',
      'ghodi for groom entry in Dehradun',
      'royal baggi for wedding in Dehradun',
      'wedding ghodi in Dehradun',
      'baggi on rent for wedding in Dehradun',
      'ghodi baggi booking in Dehradun',
      'Great Popular Band',
    ],
    imageKey: 'services.royal-baggi-horses',
    fallbackImage: '/band/twenty.jpg',
    fallbackAlt: 'Royal baggi with decorated seating for a groom entry in Dehradun',
    breadcrumbName: 'Royal Baggi & Ghodi',
    serviceName: 'Royal Baggi and Ghodi for Wedding in Dehradun',
    serviceType: 'Wedding baggi and ghodi for groom entry',
    schemaDescription:
      'Great Popular Band provides traditional royal baggi and decorated ghodi for wedding processions and groom entries in Dehradun, Rishikesh, Haridwar, Roorkee and Mussoorie.',
    faqs: royalBaggiFaqs,
  },
  'decorative-umbrella-lights': {
    canonicalPath: '/services/decorative-umbrella-lights',
    seoTitle: 'Decorative Umbrella Lights for Wedding in Dehradun | Baraat',
    seoDescription:
      'Book decorative double-layer umbrella lights for your wedding baraat in Dehradun. Evening procession glow with band and dhol. Great Popular Band. Get a quote.',
    keywords: [
      'decorative umbrella lights for wedding in Dehradun',
      'baraat umbrella lights in Dehradun',
      'chatri lights for baraat in Dehradun',
      'umbrella light decoration for wedding',
      'wedding procession lights in Dehradun',
      'Great Popular Band',
    ],
    imageKey: 'gallery.band.11',
    fallbackImage: '/band/eleven.jpg',
    fallbackAlt: 'Decorative double-layer umbrella lights in a wedding baraat in Dehradun',
    breadcrumbName: 'Decorative Umbrella Lights',
    serviceName: 'Decorative Umbrella Lights for Wedding in Dehradun',
    serviceType: 'Decorative umbrella lighting for wedding baraat',
    schemaDescription:
      'Great Popular Band provides double-layer decorative umbrella lights for wedding baraats and evening processions in Dehradun, Rishikesh, Haridwar, Roorkee and Mussoorie.',
    faqs: umbrellaLightsFaqs,
  },
  'special-effects': {
    canonicalPath: '/services/special-effects',
    seoTitle: 'Wedding Special Effects in Dehradun | Cold Pyro & CO2 Guns',
    seoDescription:
      'Book wedding special effects in Dehradun: CO2 guns, confetti shots, cold pyros, flame effects and flower showers for your baraat and entry. Get a free quote.',
    keywords: [
      'wedding special effects in Dehradun',
      'cold pyro for wedding in Dehradun',
      'CO2 gun for wedding in Dehradun',
      'confetti shots for wedding',
      'flower shower for groom entry',
      'flame effects for wedding',
      'special effects for baraat in Dehradun',
      'Great Popular Band',
    ],
    imageKey: 'services.special-effects',
    fallbackImage: '/band/eighteen.jpg',
    fallbackAlt: 'Cold pyro effect at a groom entry in a Dehradun wedding',
    breadcrumbName: 'Special Effects',
    serviceName: 'Wedding Special Effects in Dehradun',
    serviceType:
      'Wedding special effects: CO2 guns, confetti, cold pyro, flame effects and flower showers',
    schemaDescription:
      'Great Popular Band provides CO2 guns, confetti shots, cold pyros, flame effects and flower showers for wedding entries and celebrations in Dehradun, Rishikesh, Haridwar, Roorkee and Mussoorie.',
    faqs: specialEffectsFaqs,
  },
  'relationship-managers': {
    canonicalPath: '/services/relationship-managers',
    seoTitle: 'Wedding Coordinator in Dehradun | Baraat Relationship Manager',
    seoDescription:
      'Get a dedicated wedding relationship manager in Dehradun for your baraat. Timeline planning, one point of contact and on-site coordination. Call Great Popular Band.',
    keywords: [
      'wedding coordinator in Dehradun',
      'baraat coordinator in Dehradun',
      'wedding relationship manager in Dehradun',
      'baraat management in Dehradun',
      'event coordinator for wedding in Dehradun',
      'Great Popular Band',
    ],
    imageKey: 'services.relationship-managers',
    fallbackImage: '/band/eight.jpg',
    fallbackAlt:
      'Great Popular Band relationship manager coordinating a wedding baraat in Dehradun',
    breadcrumbName: 'Relationship Managers',
    serviceName: 'Wedding Coordinator and Relationship Manager in Dehradun',
    serviceType: 'Baraat coordination and event coordinator',
    schemaDescription:
      'Great Popular Band provides dedicated relationship managers and event coordinators for wedding baraats in Dehradun, Rishikesh, Haridwar, Roorkee and Mussoorie, with timeline planning and on-site coordination.',
    faqs: relationshipManagerFaqs,
  },
}

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const service = getServiceBySlug(slug)
  if (!service) {
    return { title: 'Service Not Found' }
  }

  const siteUrl = getSiteUrl()
  const images = await fetchPublicWebsiteImages()
  const enhanced = ENHANCED_SERVICE_SEO[service.slug]

  if (enhanced) {
    const resolvedImg = resolveWebsiteImage(
      images,
      enhanced.imageKey,
      enhanced.fallbackImage,
      enhanced.fallbackAlt
    )
    const absoluteImgUrl = resolvedImg.desktopUrl.startsWith('http')
      ? resolvedImg.desktopUrl
      : `${siteUrl}${resolvedImg.desktopUrl}`
    const canonicalUrl = `${siteUrl}${enhanced.canonicalPath}`

    return {
      title: { absolute: enhanced.seoTitle },
      description: enhanced.seoDescription,
      keywords: enhanced.keywords,
      alternates: {
        canonical: canonicalUrl,
      },
      robots: {
        index: true,
        follow: true,
      },
      openGraph: {
        type: 'website',
        siteName: 'Great Popular Band',
        locale: 'en_IN',
        url: canonicalUrl,
        title: enhanced.seoTitle,
        description: enhanced.seoDescription,
        images: [{ url: absoluteImgUrl, alt: resolvedImg.alt }],
      },
      twitter: {
        card: 'summary_large_image',
        title: enhanced.seoTitle,
        description: enhanced.seoDescription,
        images: [absoluteImgUrl],
      },
    }
  }

  const resolvedImg = resolveWebsiteImage(
    images,
    service.imageKey,
    service.image,
    service.alt || service.title
  )
  const absoluteImgUrl = resolvedImg.desktopUrl.startsWith('http')
    ? resolvedImg.desktopUrl
    : `${siteUrl}${resolvedImg.desktopUrl}`

  const title = `${service.title} | Great Popular Band`

  return {
    title: { absolute: title },
    description: service.description,
    alternates: {
      canonical: `${siteUrl}/services/${service.slug}`,
    },
    openGraph: {
      type: 'website',
      siteName: 'Great Popular Band',
      locale: 'en_IN',
      url: `${siteUrl}/services/${service.slug}`,
      title,
      description: service.description,
      images: [{ url: absoluteImgUrl, alt: resolvedImg.alt }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: service.description,
      images: [absoluteImgUrl],
    },
  }
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const service = getServiceBySlug(slug)
  if (!service) notFound()

  const enhanced = ENHANCED_SERVICE_SEO[service.slug]
  if (enhanced) {
    const siteUrl = getSiteUrl()
    const canonicalUrl = `${siteUrl}${enhanced.canonicalPath}`

    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${siteUrl}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Services',
          item: `${siteUrl}/services`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: enhanced.breadcrumbName,
          item: canonicalUrl,
        },
      ],
    }

    const serviceSchema = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: enhanced.serviceName,
      serviceType: enhanced.serviceType,
      description: enhanced.schemaDescription,
      url: canonicalUrl,
      areaServed: ['Dehradun', 'Rishikesh', 'Haridwar', 'Roorkee', 'Mussoorie'],
      provider: {
        '@type': 'LocalBusiness',
        name: 'Great Popular Band',
        url: `${siteUrl}/`,
        telephone: '+91-8630920806',
        address: {
          '@type': 'PostalAddress',
          streetAddress: '72, Tilak Road, Near Sai Baba Mandir',
          addressLocality: 'Dehradun',
          addressRegion: 'Uttarakhand',
          postalCode: '248001',
          addressCountry: 'IN',
        },
      },
    }

    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: enhanced.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    }

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
        {service.slug === 'punjabi-dhol-nagada' && <PunjabiDholLandingView />}
        {service.slug === 'dj-on-wheels-in-dehradun' && <DjOnWheelsLandingView />}
        {service.slug === 'vintage-cars' && <VintageCarLandingView />}
        {service.slug === 'royal-baggi-ghodi' && <RoyalBaggiLandingView />}
        {service.slug === 'decorative-umbrella-lights' && <UmbrellaLightsLandingView />}
        {service.slug === 'special-effects' && <SpecialEffectsLandingView />}
        {service.slug === 'relationship-managers' && <RelationshipManagerLandingView />}
      </>
    )
  }

  const otherServices = services.filter((s) => s.slug !== service.slug).slice(0, 3)

  return (
    <div className="w-full">
      {/* Hero */}
      <section
        className="relative py-16 sm:py-24 overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #9b1c1c 0%, #7f1d1d 50%, #4a0e0e 100%)',
        }}
      >
        <div className="section-frame relative">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider mb-6 transition-colors hover:text-[#f5e8c8]"
            style={{ color: 'rgba(245,232,200,0.85)' }}
          >
            <FiArrowLeft className="h-4 w-4" /> Back to All Services
          </Link>

          <span
            className="block section-label"
            style={{ color: 'rgba(245,232,200,0.75)' }}
          >
            {service.category}
          </span>
          <h1
            className="mt-3 text-3xl sm:text-5xl font-bold text-white leading-tight max-w-3xl"
            style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
          >
            {service.title}
          </h1>
          <div
            className="h-0.5 w-24 mt-5 mb-6"
            style={{ background: 'rgba(184,147,63,0.6)' }}
          />
          <p
            className="text-base sm:text-lg max-w-2xl leading-relaxed"
            style={{ color: 'rgba(255,255,255,0.82)', fontWeight: 300 }}
          >
            {service.description}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/contact?service=${encodeURIComponent(service.slug)}`}
              aria-label={service.bookAriaLabel || `Book ${service.title}`}
              className="btn-gold gap-2"
            >
              Book This Service <FiArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="tel:+918630920806"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10"
              style={{ borderColor: 'rgba(255,255,255,0.35)' }}
            >
              <FiPhone className="h-4 w-4" /> Call +91 86309 20806
            </a>
          </div>
        </div>
      </section>

      {/* Main Service Details */}
      <section className="py-16 sm:py-24" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame grid gap-12 lg:grid-cols-2 lg:items-center">
          <div
            className="overflow-hidden rounded-3xl aspect-[4/3] bg-[#240808]"
            style={{
              boxShadow: '0 20px 60px rgba(155,28,28,0.18)',
              border: '2px solid rgba(184,147,63,0.2)',
            }}
          >
            <ManagedImage
              imageKey={service.imageKey}
              fallbackSrc={service.image}
              fallbackAlt={service.alt || service.title}
              defaultObjectPosition={service.imagePosition || '50% 25%'}
              loading="eager"
              fetchPriority="high"
              width={900}
              height={675}
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <span className="section-label">SERVICE HIGHLIGHTS</span>
            <h2
              className="mt-3 text-2xl sm:text-3xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              What Is Included in {service.title}
            </h2>
            <div className="gold-divider w-20 mt-4" />
            <p
              className="mt-5 text-base leading-8"
              style={{ color: 'var(--text-mid)', fontWeight: 300 }}
            >
              {service.description}
            </p>

            <ul className="mt-6 space-y-3">
              {service.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-center gap-3 text-sm font-medium"
                  style={{ color: 'var(--text-mid)' }}
                >
                  <span
                    className="h-6 w-6 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      background: 'linear-gradient(135deg,#b8933f,#d4aa5a)',
                      color: '#1a0a0a',
                    }}
                  >
                    <FiCheck className="h-3.5 w-3.5" />
                  </span>
                  {feat}
                </li>
              ))}
            </ul>

            <div
              className="mt-7 rounded-2xl p-4 flex items-start gap-3"
              style={{
                background: 'var(--ivory-dark)',
                border: '1px solid rgba(184,147,63,0.2)',
              }}
            >
              <FiMapPin
                className="h-4 w-4 flex-shrink-0 mt-1"
                style={{ color: 'var(--gold)' }}
              />
              <p className="text-xs sm:text-sm m-0" style={{ color: 'var(--text-mid)' }}>
                Available across Dehradun, Rishikesh, Haridwar, Roorkee, Mussoorie, and
                nearby areas of Uttarakhand.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/contact?service=${encodeURIComponent(service.slug)}`}
                aria-label={service.bookAriaLabel || `Book ${service.title}`}
                className="btn-gold gap-2"
              >
                Book This Service <FiArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/services" className="btn-outline">
                ← All Services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Explore Other Services */}
      <section className="py-14 sm:py-20" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame">
          <div className="text-center mb-10">
            <span className="section-label">MORE SERVICES</span>
            <h2
              className="mt-2 text-2xl sm:text-3xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Explore Other Baraat &amp; Wedding Services
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {otherServices.map((item) => (
              <div key={item.slug} className="card-royal p-6 flex flex-col justify-between">
                <div>
                  <span className="section-label">{item.category}</span>
                  <h3
                    className="mt-2 text-lg font-bold"
                    style={{
                      fontFamily: 'var(--font-playfair), Playfair Display, serif',
                      color: 'var(--maroon)',
                    }}
                  >
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-mid)' }}>
                    {item.description}
                  </p>
                </div>
                <div className="mt-4 pt-3" style={{ borderTop: '1px solid rgba(184,147,63,0.15)' }}>
                  <Link
                    href={`/services/${item.slug}`}
                    className="text-sm font-semibold inline-flex items-center gap-1"
                    style={{ color: 'var(--crimson)' }}
                  >
                    Explore More →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTASection description="Contact our team today to discuss your dream celebration. We offer custom packages tailored to your vision and budget." />
    </div>
  )
}

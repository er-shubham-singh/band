import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FiArrowLeft, FiArrowRight, FiCheck, FiMapPin, FiPhone } from 'react-icons/fi'
import CTASection from '@/components/site/CTASection'
import ManagedImage from '@/components/site/ManagedImage'
import services, { getServiceBySlug } from '@/data/services'
import { getSiteUrl } from '@/lib/api'
import { fetchPublicWebsiteImages } from '@/lib/serverPublic'
import { resolveWebsiteImage } from '@/lib/websiteImages'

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

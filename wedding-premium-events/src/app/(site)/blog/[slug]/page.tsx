import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FiCalendar, FiClock, FiTag, FiUser } from 'react-icons/fi'
import BlogCard, { formatBlogDate } from '@/components/blog/BlogCard'
import BookingPromoCard from '@/components/blog/BookingPromoCard'
import SocialShareBar from '@/components/blog/SocialShareBar'
import TableOfContents from '@/components/blog/TableOfContents'
import {
  getSiteUrl,
  resolveMediaUrl,
  type BlogPost,
  type SiteSettings,
} from '@/lib/api'
import { serverFetchPublic } from '@/lib/serverPublic'
import { sanitizeBlogHtml } from '@/lib/sanitize'

export const dynamic = 'force-dynamic'

interface ArticleResponse {
  post: BlogPost
  relatedPosts: BlogPost[]
  isPreview: boolean
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ previewToken?: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const sp = await searchParams
  const siteUrl = getSiteUrl()
  const previewQs = sp.previewToken
    ? `?previewToken=${encodeURIComponent(sp.previewToken)}`
    : ''

  const [articleRes, settingsRes] = await Promise.all([
    serverFetchPublic<ArticleResponse>(`/public/blogs/${slug}${previewQs}`),
    serverFetchPublic<{ settings: SiteSettings }>('/public/settings'),
  ])

  const post = articleRes.data?.post
  if (!post) {
    return {
      title: 'Article Not Found',
      robots: { index: false, follow: false },
    }
  }

  const isPreview = Boolean(articleRes.data?.isPreview)
  const settings = settingsRes.data?.settings

  const metaTitle = post.seo?.metaTitle || post.title
  const metaDescription =
    post.seo?.metaDescription ||
    post.excerpt ||
    settings?.defaultMetaDescription ||
    'Wedding Baraat guide by Great Popular Band.'
  const canonicalUrl = post.seo?.canonicalUrl || `${siteUrl}/blog/${post.slug}`
  const ogImage = resolveMediaUrl(
    post.seo?.ogImage || post.featuredImage?.url || settings?.defaultOgImage
  )
  const twitterImage = resolveMediaUrl(post.seo?.twitterImage || ogImage)

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: post.seo?.keywords?.length ? post.seo.keywords : undefined,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: isPreview
      ? { index: false, follow: false }
      : {
          index: !post.seo?.noIndex,
          follow: !post.seo?.noFollow,
        },
    openGraph: {
      type: 'article',
      title: post.seo?.ogTitle || metaTitle,
      description: post.seo?.ogDescription || metaDescription,
      url: canonicalUrl,
      publishedTime: post.publishedAt || undefined,
      modifiedTime: post.updatedAt || undefined,
      authors: post.authorName ? [post.authorName] : undefined,
      images: [
        {
          url: ogImage,
          alt: post.featuredImage?.alt || post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.seo?.twitterTitle || metaTitle,
      description: post.seo?.twitterDescription || metaDescription,
      images: [twitterImage],
    },
  }
}

export default async function BlogArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ previewToken?: string }>
}) {
  const { slug } = await params
  const sp = await searchParams
  const siteUrl = getSiteUrl()
  const previewQs = sp.previewToken
    ? `?previewToken=${encodeURIComponent(sp.previewToken)}`
    : ''

  const [articleRes, settingsRes] = await Promise.all([
    serverFetchPublic<ArticleResponse>(`/public/blogs/${slug}${previewQs}`),
    serverFetchPublic<{ settings: SiteSettings }>('/public/settings'),
  ])

  if (!articleRes.data?.post) {
    notFound()
  }

  const { post, relatedPosts, isPreview } = articleRes.data
  const settings = settingsRes.data?.settings
  const articleUrl = post.seo?.canonicalUrl || `${siteUrl}/blog/${post.slug}`
  const featuredImageUrl = resolveMediaUrl(post.featuredImage?.url)
  const sanitizedHtml = sanitizeBlogHtml(post.contentHtml || '')

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.seo?.metaTitle || post.title,
    description: post.seo?.metaDescription || post.excerpt || '',
    image: featuredImageUrl,
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt || post.publishedAt || post.createdAt,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    author: {
      '@type': 'Person',
      name: post.authorName || 'Great Popular Band Editorial',
    },
    publisher: {
      '@type': 'Organization',
      name: settings?.organizationName || 'Great Popular Band',
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}${settings?.organizationLogo || '/image.png'}`,
      },
    },
    keywords: post.seo?.keywords?.join(', ') || undefined,
  }

  const breadcrumbList = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/blog` },
  ]
  if (post.category) {
    breadcrumbList.push({
      '@type': 'ListItem',
      position: 3,
      name: post.category.name,
      item: `${siteUrl}/blog/category/${post.category.slug}`,
    })
    breadcrumbList.push({
      '@type': 'ListItem',
      position: 4,
      name: post.title,
      item: articleUrl,
    })
  } else {
    breadcrumbList.push({
      '@type': 'ListItem',
      position: 3,
      name: post.title,
      item: articleUrl,
    })
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbList,
  }

  return (
    <div className="w-full" style={{ background: 'var(--ivory)' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {isPreview && (
        <div className="bg-amber-100 border-b border-amber-300 text-amber-950 text-center py-2.5 px-4 text-xs sm:text-sm font-semibold">
          Preview Mode — This article is currently{' '}
          <span className="uppercase">{post.status}</span> and is not indexed by search
          engines.
        </div>
      )}

      {/* Header */}
      <section
        className="py-14 sm:py-20"
        style={{
          background: 'linear-gradient(135deg, #9b1c1c 0%, #7f1d1d 50%, #4a0e0e 100%)',
        }}
      >
        <div className="section-frame max-w-5xl">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs mb-6 text-[#f5e8c8]/80"
          >
            <Link href="/" className="hover:underline">
              Home
            </Link>
            <span>/</span>
            <Link href="/blog" className="hover:underline">
              Blog
            </Link>
            {post.category && (
              <>
                <span>/</span>
                <Link
                  href={`/blog/category/${post.category.slug}`}
                  className="hover:underline"
                >
                  {post.category.name}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-white font-medium line-clamp-1">{post.title}</span>
          </nav>

          {post.category && (
            <Link
              href={`/blog/category/${post.category.slug}`}
              className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold mb-4"
              style={{
                background: 'linear-gradient(135deg,#b8933f,#d4aa5a)',
                color: '#1a0a0a',
              }}
            >
              {post.category.name}
            </Link>
          )}

          <h1
            className="text-3xl sm:text-5xl font-bold text-white leading-tight"
            style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
          >
            {post.title}
          </h1>

          {post.excerpt && (
            <p
              className="mt-5 text-base sm:text-lg max-w-3xl leading-relaxed"
              style={{ color: 'rgba(255,255,255,0.82)', fontWeight: 300 }}
            >
              {post.excerpt}
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-5 text-xs sm:text-sm text-[#f5e8c8]">
            <span className="inline-flex items-center gap-2">
              <FiUser className="h-4 w-4" />
              {post.authorName || 'Great Popular Band Editorial'}
            </span>
            <span className="inline-flex items-center gap-2">
              <FiCalendar className="h-4 w-4" />
              {formatBlogDate(post.publishedAt || post.createdAt)}
            </span>
            <span className="inline-flex items-center gap-2">
              <FiClock className="h-4 w-4" />
              {post.readingTimeMinutes || 1} min read
            </span>
          </div>
        </div>
      </section>

      {/* Body + Sidebar */}
      <section className="py-12 sm:py-16">
        <div className="section-frame">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] items-start">
            {/* Main Column */}
            <div className="space-y-8">
              {post.featuredImage?.url && (
                <figure className="overflow-hidden rounded-3xl bg-white p-2 border border-[#b8933f]/25 shadow-sm">
                  <img
                    src={featuredImageUrl}
                    alt={post.featuredImage.alt || post.title}
                    className="w-full max-h-[500px] object-cover rounded-2xl"
                  />
                  {post.featuredImage.caption && (
                    <figcaption className="px-4 py-2.5 text-center text-xs text-[#5c3a2a] italic">
                      {post.featuredImage.caption}
                    </figcaption>
                  )}
                </figure>
              )}

              {/* Mobile TOC */}
              {post.headings && post.headings.length > 0 && (
                <div className="lg:hidden">
                  <TableOfContents headings={post.headings} />
                </div>
              )}

              {/* Sanitized Article HTML */}
              <article
                className="rounded-3xl bg-white p-6 sm:p-10 border border-[#b8933f]/20 shadow-sm prose-royal"
                dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
              />

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mr-1"
                    style={{ color: 'var(--maroon)' }}
                  >
                    <FiTag className="h-3.5 w-3.5" style={{ color: 'var(--gold)' }} />
                    Tags:
                  </span>
                  {post.tags.map((tag) => (
                    <Link
                      key={tag._id}
                      href={`/blog?tag=${encodeURIComponent(tag.slug)}`}
                      className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-white border border-[#b8933f]/30 text-[#4a0e0e] hover:bg-[#fef2f2] transition"
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* Social Share */}
              <SocialShareBar url={articleUrl} title={post.title} />

              {/* Author Box */}
              <div
                className="rounded-2xl p-6 sm:p-7 bg-white flex flex-col sm:flex-row items-start sm:items-center gap-5"
                style={{ border: '1px solid rgba(184,147,63,0.22)' }}
              >
                <div
                  className="h-16 w-16 rounded-full overflow-hidden flex-shrink-0 border-2"
                  style={{ borderColor: 'var(--gold)' }}
                >
                  <img
                    src="/image.png"
                    alt={post.authorName || 'Great Popular Band'}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="section-label">Written By</p>
                  <h3
                    className="text-xl font-bold mt-0.5"
                    style={{
                      fontFamily: 'var(--font-playfair), Playfair Display, serif',
                      color: 'var(--maroon)',
                    }}
                  >
                    {post.authorName || 'Great Popular Band Editorial'}
                  </h3>
                  <p className="text-xs font-semibold mb-2" style={{ color: 'var(--gold)' }}>
                    {post.authorRole || 'Royal Baraat Specialists'}
                  </p>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-mid)' }}>
                    {post.authorBio ||
                      'Serving royal Indian Baraats since 1990 with Punjabi Dhol, brass bands, DJ on Wheels, vintage cars, and heritage baggis.'}
                  </p>
                </div>
              </div>

              {/* Booking & Enquiry CTA */}
              <BookingPromoCard />
            </div>

            {/* Sticky Sidebar */}
            <aside className="space-y-6 lg:sticky lg:top-24">
              {post.headings && post.headings.length > 0 && (
                <div className="hidden lg:block">
                  <TableOfContents headings={post.headings} />
                </div>
              )}

              <div
                className="rounded-2xl p-6 bg-white space-y-4"
                style={{ border: '1px solid rgba(184,147,63,0.24)' }}
              >
                <p className="section-label">Explore Services</p>
                <h3
                  className="text-xl font-bold"
                  style={{
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                    color: 'var(--maroon)',
                  }}
                >
                  Plan Your Baraat Entrance
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-mid)' }}>
                  Compare Spark, Thunder, Grand Fest band packages and DJ on Wheels setups.
                </p>
                <div className="flex flex-col gap-2.5 pt-1">
                  <Link href="/packages" className="btn-gold text-center">
                    View Wedding Packages
                  </Link>
                  <Link href="/contact" className="btn-outline text-center">
                    Book Consultation
                  </Link>
                </div>
              </div>
            </aside>
          </div>

          {/* Related Articles */}
          {relatedPosts.length > 0 && (
            <div className="mt-20">
              <div className="text-center mb-10">
                <span className="section-label">Continue Reading</span>
                <h2
                  className="mt-2 text-3xl font-bold"
                  style={{
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                    color: 'var(--maroon)',
                  }}
                >
                  Related Wedding &amp; Baraat Guides
                </h2>
                <div className="gold-divider w-24 mx-auto mt-4" />
              </div>

              <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                {relatedPosts.map((rel) => (
                  <BlogCard key={rel._id} post={rel} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

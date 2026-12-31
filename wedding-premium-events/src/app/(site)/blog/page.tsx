import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { FiArrowRight, FiCalendar, FiClock } from 'react-icons/fi'
import BlogCard, { formatBlogDate } from '@/components/blog/BlogCard'
import BlogSearchAndFilter from '@/components/blog/BlogSearchAndFilter'
import Pagination from '@/components/blog/Pagination'
import CTASection from '@/components/site/CTASection'
import {
  getSiteUrl,
  resolveMediaUrl,
  type BlogPost,
  type Category,
  type PaginationInfo,
  type SiteSettings,
} from '@/lib/api'
import { isOptimizableImageSrc } from '@/lib/bandImageDimensions'
import { serverFetchPublic } from '@/lib/serverPublic'

export const dynamic = 'force-dynamic'

interface BlogIndexData {
  posts: BlogPost[]
  featuredPost: BlogPost | null
  categories: Category[]
  pagination: PaginationInfo
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>
}): Promise<Metadata> {
  const sp = await searchParams
  const siteUrl = getSiteUrl()
  const settingsRes = await serverFetchPublic<{ settings: SiteSettings }>('/public/settings')
  const settings = settingsRes.data?.settings

  const page = Number(sp.page) || 1
  const q = sp.q?.trim()
  const baseTitle =
    settings?.defaultMetaTitle ||
    'Great Popular Band Blog | Royal Wedding Baraat & Event Guides'
  const title = page > 1 ? `${baseTitle} - Page ${page}` : baseTitle
  const description =
    settings?.defaultMetaDescription ||
    'Wedding Baraat tips, Punjabi Dhol traditions, DJ on Wheels inspiration, and royal procession guides by Great Popular Band.'

  return {
    title,
    description,
    keywords: settings?.defaultKeywords || [
      'wedding baraat blog',
      'Indian wedding band',
      'Punjabi dhol',
      'DJ on wheels',
    ],
    alternates: {
      canonical: `${siteUrl}/blog`,
    },
    robots: q
      ? { index: false, follow: true }
      : {
          index: settings?.robotsIndexSite ?? true,
          follow: true,
        },
    openGraph: {
      type: 'website',
      title,
      description,
      url: `${siteUrl}/blog`,
      images: [
        {
          url: resolveMediaUrl(settings?.defaultOgImage),
          alt: 'Great Popular Band Wedding Journal',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [resolveMediaUrl(settings?.defaultOgImage)],
    },
  }
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; tag?: string }>
}) {
  const sp = await searchParams
  const page = Math.max(1, Number(sp.page) || 1)
  const q = sp.q?.trim() || ''
  const tag = sp.tag?.trim() || ''

  const queryParams = new URLSearchParams({ page: String(page) })
  if (q) queryParams.set('q', q)
  if (tag) queryParams.set('tag', tag)

  const [blogRes, settingsRes] = await Promise.all([
    serverFetchPublic<BlogIndexData>(`/public/blogs?${queryParams.toString()}`),
    serverFetchPublic<{ settings: SiteSettings }>('/public/settings'),
  ])

  const data = blogRes.data || {
    posts: [],
    featuredPost: null,
    categories: [],
    pagination: { page: 1, limit: 9, total: 0, totalPages: 1 },
  }
  const settings = settingsRes.data?.settings

  const featured = data.featuredPost
  const gridPosts = featured
    ? data.posts.filter((p) => p._id !== featured._id)
    : data.posts

  return (
    <div className="w-full">
      {/* Hero Header */}
      <section
        className="relative py-20 sm:py-24 overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #9b1c1c 0%, #7f1d1d 50%, #4a0e0e 100%)',
        }}
      >
        <div className="section-frame relative text-center">
          <span className="section-label" style={{ color: 'rgba(245,232,200,0.75)' }}>
            Wedding Stories &amp; Baraat Guides
          </span>
          <h1
            className="mt-4 text-4xl sm:text-5xl font-bold text-white"
            style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
          >
            {settings?.blogTitle || 'Royal Baraat & Wedding Celebrations Journal'}
          </h1>
          <div
            className="h-0.5 w-24 mx-auto mt-5 mb-6"
            style={{ background: 'rgba(184,147,63,0.6)' }}
          />
          <p
            className="text-lg max-w-2xl mx-auto"
            style={{ color: 'rgba(255,255,255,0.76)', fontWeight: 300 }}
          >
            {settings?.blogDescription ||
              'Expert wedding Baraat guides, Punjabi Dhol traditions, DJ on Wheels ideas, vintage car entries, and royal celebration inspiration from Great Popular Band.'}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-14 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame">
          <BlogSearchAndFilter
            categories={data.categories}
            activeCategorySlug="all"
            initialQuery={q}
            basePath="/blog"
          />

          {/* Active Search/Tag Banner */}
          {(q || tag) && (
            <div className="mb-8 text-center text-sm" style={{ color: 'var(--text-mid)' }}>
              Showing results
              {q ? (
                <>
                  {' '}
                  for <strong className="text-[#4a0e0e]">&ldquo;{q}&rdquo;</strong>
                </>
              ) : null}
              {tag ? (
                <>
                  {' '}
                  tagged <strong className="text-[#4a0e0e]">#{tag}</strong>
                </>
              ) : null}{' '}
              ({data.pagination.total} article{data.pagination.total === 1 ? '' : 's'})
            </div>
          )}

          {/* Featured Article */}
          {featured && !q && !tag && page === 1 && (
            <div className="mb-14">
              <div className="card-royal overflow-hidden grid lg:grid-cols-[1.1fr_1fr]">
                <Link
                  href={`/blog/${featured.slug}`}
                  className="relative flex items-center justify-center w-full overflow-hidden self-stretch"
                  style={{ background: 'var(--gold-pale)' }}
                >
                  <Image
                    src={resolveMediaUrl(featured.featuredImage?.url)}
                    alt={featured.featuredImage?.alt || featured.title}
                    width={960}
                    height={640}
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    priority
                    unoptimized={!isOptimizableImageSrc(resolveMediaUrl(featured.featuredImage?.url))}
                    className="block w-full h-auto object-contain"
                  />
                  <span
                    className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider shadow-sm"
                    style={{
                      background: 'linear-gradient(135deg,#b8933f,#d4aa5a)',
                      color: '#1a0a0a',
                    }}
                  >
                    ✦ Featured Guide
                  </span>
                </Link>

                <div className="p-8 sm:p-10 flex flex-col justify-center">
                  <div className="flex flex-wrap items-center gap-3 text-xs mb-3">
                    {featured.category && (
                      <Link
                        href={`/blog/category/${featured.category.slug}`}
                        className="px-3 py-1 rounded-full font-semibold"
                        style={{
                          background: 'var(--crimson-light)',
                          color: 'var(--crimson)',
                        }}
                      >
                        {featured.category.name}
                      </Link>
                    )}
                    <span
                      className="inline-flex items-center gap-1"
                      style={{ color: 'var(--text-mid)' }}
                    >
                      <FiCalendar className="h-3.5 w-3.5" style={{ color: 'var(--gold)' }} />
                      {formatBlogDate(featured.publishedAt || featured.createdAt)}
                    </span>
                    <span
                      className="inline-flex items-center gap-1"
                      style={{ color: 'var(--text-mid)' }}
                    >
                      <FiClock className="h-3.5 w-3.5" style={{ color: 'var(--gold)' }} />
                      {featured.readingTimeMinutes || 1} min read
                    </span>
                  </div>

                  <h2
                    className="text-2xl sm:text-3xl font-bold mb-4"
                    style={{
                      fontFamily: 'var(--font-playfair), Playfair Display, serif',
                      color: 'var(--maroon)',
                    }}
                  >
                    <Link href={`/blog/${featured.slug}`} className="hover:text-[#9b1c1c]">
                      {featured.title}
                    </Link>
                  </h2>

                  <p
                    className="text-sm sm:text-base leading-7 mb-6"
                    style={{ color: 'var(--text-mid)' }}
                  >
                    {featured.excerpt}
                  </p>

                  <div>
                    <Link href={`/blog/${featured.slug}`} className="btn-gold gap-2">
                      Read Featured Article <FiArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Latest Grid */}
          {gridPosts.length > 0 ? (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {gridPosts.map((post) => (
                <BlogCard key={post._id} post={post} />
              ))}
            </div>
          ) : (
            <div className="card-royal p-12 text-center max-w-xl mx-auto">
              <p
                className="text-2xl font-bold mb-2"
                style={{
                  fontFamily: 'var(--font-playfair), Playfair Display, serif',
                  color: 'var(--maroon)',
                }}
              >
                {q ? 'No matching articles found' : 'New Celebration Guides Coming Soon'}
              </p>
              <p className="text-sm mb-6" style={{ color: 'var(--text-mid)' }}>
                {q
                  ? 'Try another search term or browse one of our wedding categories above.'
                  : 'Our editorial team is crafting royal Baraat tips and live music guides. Check back shortly or contact us to plan your celebration.'}
              </p>
              <Link href={q ? '/blog' : '/contact'} className="btn-outline">
                {q ? 'Reset Filters' : 'Plan Your Baraat →'}
              </Link>
            </div>
          )}

          <Pagination
            currentPage={data.pagination.page}
            totalPages={data.pagination.totalPages}
            basePath="/blog"
            query={q}
          />
        </div>
      </section>

      <CTASection />
    </div>
  )
}

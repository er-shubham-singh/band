import React, { Suspense } from 'react'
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
import {
  isOptimizableImageSrc,
  resolveFallbackDimensions,
} from '@/lib/bandImageDimensions'
import { serverFetchPublic } from '@/lib/serverPublic'

interface BlogIndexData {
  posts: BlogPost[]
  featuredPost: BlogPost | null
  categories: Category[]
  pagination: PaginationInfo
}

const BLOG_TITLE = 'Blog | Wedding Band in Dehradun & DJ on Wheels Guides'
const BLOG_DESCRIPTION =
  'Read baraat tips & guides from the best wedding band in Dehradun. Explore DJ on Wheels in Dehradun ideas, dhol traditions & vintage car entries. Plan now!'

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
  const title = page > 1 ? `${BLOG_TITLE} - Page ${page}` : BLOG_TITLE
  const description = BLOG_DESCRIPTION
  const ogImageUrl = resolveMediaUrl(settings?.defaultOgImage)
  const absoluteOgUrl = ogImageUrl.startsWith('http')
    ? ogImageUrl
    : `${siteUrl}${ogImageUrl}`

  return {
    title: {
      absolute: title,
    },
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
      siteName: 'Great Popular Band',
      locale: 'en_IN',
      title,
      description,
      url: `${siteUrl}/blog`,
      images: [
        {
          url: absoluteOgUrl,
          alt: 'Great Popular Band Wedding Journal',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [absoluteOgUrl],
    },
  }
}

function BlogFeedSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading blog articles" className="space-y-12">
      <div className="mb-12 space-y-6">
        <div className="max-w-xl mx-auto h-12 rounded-full bg-white/80 animate-pulse border border-[#b8933f]/20" />
        <div className="flex flex-wrap justify-center gap-2.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-9 w-28 rounded-full bg-[#fffaf0] animate-pulse border border-[#b8933f]/20"
            />
          ))}
        </div>
      </div>
      <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="card-royal overflow-hidden animate-pulse">
            <div className="h-52 w-full bg-[#fefbf2]" />
            <div className="p-6 space-y-3">
              <div className="h-3 w-32 rounded bg-[#f5ede0]" />
              <div className="h-6 w-4/5 rounded bg-[#f5e8c8]/60" />
              <div className="h-4 w-full rounded bg-[#f5ede0]" />
              <div className="h-4 w-2/3 rounded bg-[#f5ede0]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

async function BlogFeedContent({
  page,
  q,
  tag,
}: {
  page: number
  q: string
  tag: string
}) {
  const queryParams = new URLSearchParams({ page: String(page) })
  if (q) queryParams.set('q', q)
  if (tag) queryParams.set('tag', tag)

  const blogRes = await serverFetchPublic<BlogIndexData>(
    `/public/blogs?${queryParams.toString()}`
  )

  const data = blogRes.data || {
    posts: [],
    featuredPost: null,
    categories: [],
    pagination: { page: 1, limit: 9, total: 0, totalPages: 1 },
  }

  const featured = data.featuredPost
  const gridPosts = featured
    ? data.posts.filter((p) => p._id !== featured._id)
    : data.posts

  const featuredImageUrl = featured
    ? resolveMediaUrl(featured.featuredImage?.url)
    : ''
  const featuredDims = featured
    ? resolveFallbackDimensions(featuredImageUrl, 960, 640)
    : { width: 960, height: 640 }

  return (
    <>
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
                src={featuredImageUrl}
                alt={featured.featuredImage?.alt || featured.title}
                width={featuredDims.width}
                height={featuredDims.height}
                sizes="(max-width: 1024px) 100vw, 55vw"
                priority
                unoptimized={!isOptimizableImageSrc(featuredImageUrl)}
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
          {gridPosts.map((post, idx) => (
            <BlogCard
              key={post._id}
              post={post}
              priority={!featured && idx === 0}
            />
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
    </>
  )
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

  const settingsRes = await serverFetchPublic<{ settings: SiteSettings }>('/public/settings')
  const settings = settingsRes.data?.settings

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
          <Suspense fallback={<BlogFeedSkeleton />}>
            <BlogFeedContent page={page} q={q} tag={tag} />
          </Suspense>
        </div>
      </section>

      <CTASection />
    </div>
  )
}

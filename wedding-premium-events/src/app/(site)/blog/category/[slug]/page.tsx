import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import BlogCard from '@/components/blog/BlogCard'
import BlogSearchAndFilter from '@/components/blog/BlogSearchAndFilter'
import Pagination from '@/components/blog/Pagination'
import CTASection from '@/components/site/CTASection'
import {
  getSiteUrl,
  type BlogPost,
  type Category,
  type PaginationInfo,
} from '@/lib/api'
import { serverFetchPublic } from '@/lib/serverPublic'

export const dynamic = 'force-dynamic'

interface CategoryPageData {
  category: Category
  categories: Category[]
  posts: BlogPost[]
  pagination: PaginationInfo
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const siteUrl = getSiteUrl()
  const res = await serverFetchPublic<CategoryPageData>(`/public/categories/${slug}`)

  if (!res.data?.category) {
    return {
      title: 'Category Not Found',
      robots: { index: false, follow: false },
    }
  }

  const cat = res.data.category
  const title = cat.seoTitle || `${cat.name} | Great Popular Band Blog`
  const description =
    cat.seoDescription ||
    cat.description ||
    `Explore wedding Baraat articles and planning guides in ${cat.name} by Great Popular Band.`

  return {
    title,
    description,
    alternates: {
      canonical: `${siteUrl}/blog/category/${cat.slug}`,
    },
    openGraph: {
      type: 'website',
      title,
      description,
      url: `${siteUrl}/blog/category/${cat.slug}`,
    },
  }
}

export default async function BlogCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string }>
}) {
  const { slug } = await params
  const sp = await searchParams
  const page = Math.max(1, Number(sp.page) || 1)
  const siteUrl = getSiteUrl()

  const res = await serverFetchPublic<CategoryPageData>(
    `/public/categories/${slug}?page=${page}`
  )

  if (!res.data?.category) {
    notFound()
  }

  const { category, categories, posts, pagination } = res.data

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/blog` },
      {
        '@type': 'ListItem',
        position: 3,
        name: category.name,
        item: `${siteUrl}/blog/category/${category.slug}`,
      },
    ],
  }

  return (
    <div className="w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <section
        className="relative py-20 sm:py-24 overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #9b1c1c 0%, #7f1d1d 50%, #4a0e0e 100%)',
        }}
      >
        <div className="section-frame relative text-center">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center justify-center gap-2 text-xs mb-4 text-[#f5e8c8]/80"
          >
            <Link href="/" className="hover:underline">
              Home
            </Link>
            <span>/</span>
            <Link href="/blog" className="hover:underline">
              Blog
            </Link>
            <span>/</span>
            <span className="text-white font-semibold">{category.name}</span>
          </nav>

          <h1
            className="text-4xl sm:text-5xl font-bold text-white"
            style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
          >
            {category.name}
          </h1>
          <div
            className="h-0.5 w-24 mx-auto mt-5 mb-6"
            style={{ background: 'rgba(184,147,63,0.6)' }}
          />
          <p
            className="text-lg max-w-2xl mx-auto"
            style={{ color: 'rgba(255,255,255,0.75)', fontWeight: 300 }}
          >
            {category.description ||
              `Curated articles and wedding planning inspiration for ${category.name}.`}
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame">
          <BlogSearchAndFilter
            categories={categories}
            activeCategorySlug={category.slug}
            basePath="/blog"
          />

          {posts.length > 0 ? (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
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
                No published articles in this category yet
              </p>
              <p className="text-sm mb-6" style={{ color: 'var(--text-mid)' }}>
                Browse all wedding blog articles or explore our Baraat services.
              </p>
              <Link href="/blog" className="btn-outline">
                View All Articles →
              </Link>
            </div>
          )}

          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            basePath={`/blog/category/${category.slug}`}
          />
        </div>
      </section>

      <CTASection />
    </div>
  )
}

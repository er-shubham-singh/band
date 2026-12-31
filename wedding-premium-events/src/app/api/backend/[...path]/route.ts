import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { HttpError } from '@/lib/contentProcessor'
import {
  handleAuthBootstrap,
  handleAuthLogin,
  handleAuthLogout,
  handleAuthMe,
  handleAuthStatus,
} from '@/lib/supabase/handlers/auth'
import {
  handleCreateAdminBlog,
  handleDashboardStats,
  handleDeleteAdminBlog,
  handleDuplicateBlog,
  handleGetAdminBlog,
  handleListAdminBlogs,
  handleUpdateAdminBlog,
  handleUpdateBlogStatus,
} from '@/lib/supabase/handlers/blogs'
import {
  handleCreateCategory,
  handleCreateTag,
  handleDeleteCategory,
  handleDeleteTag,
  handleListCategories,
  handleListTags,
  handleUpdateCategory,
  handleUpdateTag,
} from '@/lib/supabase/handlers/taxonomy'
import {
  handleDeleteMedia,
  handleListMedia,
  handleUploadMedia,
  handleUpdateMedia,
} from '@/lib/supabase/handlers/media'
import {
  handleGetAdminSettings,
  handleUpdateAdminSettings,
} from '@/lib/supabase/handlers/settings'
import {
  handleCancelWebsiteImage,
  handleGetWebsiteImage,
  handleListWebsiteImages,
  handlePublishWebsiteImage,
  handleRestoreWebsiteImage,
  handleStageWebsiteImage,
  handleUploadWebsiteImageFile,
} from '@/lib/supabase/handlers/websiteImages'
import {
  queryPublicBlogBySlug,
  queryPublicBlogs,
  queryPublicCategories,
  queryPublicCategoryBySlug,
  queryPublicSettings,
  queryPublicTags,
  queryPublicWebsiteImagesMap,
  querySitemapEntries,
} from '@/lib/supabase/handlers/public'

async function dispatch(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params
  const method = request.method.toUpperCase()
  const key = `${method} /${path.join('/')}`

  try {
    // Health
    if (key === 'GET /health') {
      return NextResponse.json({
        success: true,
        status: 'ok',
        provider: 'supabase',
      })
    }

    // Admin Auth
    if (key === 'GET /admin/auth/status') {
      const r = await handleAuthStatus()
      return NextResponse.json(r.body, { status: r.status })
    }
    if (key === 'POST /admin/auth/bootstrap') {
      const r = await handleAuthBootstrap(request)
      return NextResponse.json(r.body, { status: r.status })
    }
    if (key === 'POST /admin/auth/login') {
      const r = await handleAuthLogin(request)
      return NextResponse.json(r.body, { status: r.status })
    }
    if (key === 'POST /admin/auth/logout') {
      const r = await handleAuthLogout()
      return NextResponse.json(r.body, { status: r.status })
    }
    if (key === 'GET /admin/auth/me') {
      const r = await handleAuthMe(request)
      return NextResponse.json(r.body, { status: r.status })
    }

    // Admin Dashboard & Blogs
    if (key === 'GET /admin/dashboard/stats') {
      const r = await handleDashboardStats(request)
      return NextResponse.json(r.body, { status: r.status })
    }
    if (key === 'GET /admin/blogs') {
      const r = await handleListAdminBlogs(request)
      return NextResponse.json(r.body, { status: r.status })
    }
    if (key === 'POST /admin/blogs') {
      const r = await handleCreateAdminBlog(request)
      revalidateTag('public-blogs')
      revalidatePath('/blog')
      return NextResponse.json(r.body, { status: r.status })
    }
    if (path.length === 3 && path[0] === 'admin' && path[1] === 'blogs') {
      const id = path[2]
      if (method === 'GET') {
        const r = await handleGetAdminBlog(request, id)
        return NextResponse.json(r.body, { status: r.status })
      }
      if (method === 'PUT') {
        const r = await handleUpdateAdminBlog(request, id)
        revalidateTag('public-blogs')
        revalidatePath('/blog')
        return NextResponse.json(r.body, { status: r.status })
      }
      if (method === 'DELETE') {
        const r = await handleDeleteAdminBlog(request, id)
        revalidateTag('public-blogs')
        revalidatePath('/blog')
        return NextResponse.json(r.body, { status: r.status })
      }
    }
    if (path.length === 4 && path[0] === 'admin' && path[1] === 'blogs') {
      const id = path[2]
      const action = path[3]
      if (method === 'PATCH' && action === 'status') {
        const r = await handleUpdateBlogStatus(request, id)
        revalidateTag('public-blogs')
        revalidatePath('/blog')
        return NextResponse.json(r.body, { status: r.status })
      }
      if (method === 'POST' && action === 'duplicate') {
        const r = await handleDuplicateBlog(request, id)
        revalidateTag('public-blogs')
        revalidatePath('/blog')
        return NextResponse.json(r.body, { status: r.status })
      }
    }

    // Admin Categories & Tags
    if (key === 'GET /admin/categories') {
      const r = await handleListCategories(request)
      return NextResponse.json(r.body, { status: r.status })
    }
    if (key === 'POST /admin/categories') {
      const r = await handleCreateCategory(request)
      revalidateTag('public-blogs')
      revalidatePath('/blog')
      return NextResponse.json(r.body, { status: r.status })
    }
    if (path.length === 3 && path[0] === 'admin' && path[1] === 'categories') {
      if (method === 'PUT') {
        const r = await handleUpdateCategory(request, path[2])
        revalidateTag('public-blogs')
        revalidatePath('/blog')
        return NextResponse.json(r.body, { status: r.status })
      }
      if (method === 'DELETE') {
        const r = await handleDeleteCategory(request, path[2])
        revalidateTag('public-blogs')
        revalidatePath('/blog')
        return NextResponse.json(r.body, { status: r.status })
      }
    }

    if (key === 'GET /admin/tags') {
      const r = await handleListTags(request)
      return NextResponse.json(r.body, { status: r.status })
    }
    if (key === 'POST /admin/tags') {
      const r = await handleCreateTag(request)
      revalidateTag('public-blogs')
      revalidatePath('/blog')
      return NextResponse.json(r.body, { status: r.status })
    }
    if (path.length === 3 && path[0] === 'admin' && path[1] === 'tags') {
      if (method === 'PUT') {
        const r = await handleUpdateTag(request, path[2])
        revalidateTag('public-blogs')
        revalidatePath('/blog')
        return NextResponse.json(r.body, { status: r.status })
      }
      if (method === 'DELETE') {
        const r = await handleDeleteTag(request, path[2])
        revalidateTag('public-blogs')
        revalidatePath('/blog')
        return NextResponse.json(r.body, { status: r.status })
      }
    }

    // Admin Media
    if (key === 'GET /admin/media') {
      const r = await handleListMedia(request)
      return NextResponse.json(r.body, { status: r.status })
    }
    if (key === 'POST /admin/media/upload') {
      const r = await handleUploadMedia(request)
      return NextResponse.json(r.body, { status: r.status })
    }
    if (path.length === 3 && path[0] === 'admin' && path[1] === 'media') {
      if (method === 'PUT') {
        const r = await handleUpdateMedia(request, path[2])
        return NextResponse.json(r.body, { status: r.status })
      }
      if (method === 'DELETE') {
        const r = await handleDeleteMedia(request, path[2])
        return NextResponse.json(r.body, { status: r.status })
      }
    }

    // Admin SEO Settings
    if (key === 'GET /admin/settings') {
      const r = await handleGetAdminSettings(request)
      return NextResponse.json(r.body, { status: r.status })
    }
    if (key === 'PUT /admin/settings') {
      const r = await handleUpdateAdminSettings(request)
      revalidateTag('site-settings')
      revalidatePath('/blog')
      revalidatePath('/robots.txt')
      return NextResponse.json(r.body, { status: r.status })
    }

    // Admin Website Image Management
    if (key === 'GET /admin/website-images') {
      const r = await handleListWebsiteImages(request)
      return NextResponse.json(r.body, { status: r.status })
    }
    if (key === 'POST /admin/website-images/upload') {
      const r = await handleUploadWebsiteImageFile(request)
      return NextResponse.json(r.body, { status: r.status })
    }
    if (
      method === 'GET' &&
      path.length === 3 &&
      path[0] === 'admin' &&
      path[1] === 'website-images'
    ) {
      const r = await handleGetWebsiteImage(request, path[2])
      return NextResponse.json(r.body, { status: r.status })
    }
    if (
      path.length === 4 &&
      path[0] === 'admin' &&
      path[1] === 'website-images'
    ) {
      const id = path[2]
      const action = path[3]
      if (method === 'PUT' && action === 'stage') {
        const r = await handleStageWebsiteImage(request, id)
        return NextResponse.json(r.body, { status: r.status })
      }
      if (method === 'POST' && action === 'publish') {
        const r = await handlePublishWebsiteImage(request, id)
        revalidateTag('website-images')
        revalidatePath('/', 'layout')
        return NextResponse.json(r.body, { status: r.status })
      }
      if (method === 'POST' && action === 'cancel') {
        const r = await handleCancelWebsiteImage(request, id)
        return NextResponse.json(r.body, { status: r.status })
      }
      if (method === 'POST' && action === 'restore') {
        const r = await handleRestoreWebsiteImage(request, id)
        revalidateTag('website-images')
        revalidatePath('/', 'layout')
        return NextResponse.json(r.body, { status: r.status })
      }
    }

    // Public API routes
    if (key === 'GET /public/blogs') {
      const data = await queryPublicBlogs(request.nextUrl.searchParams)
      return NextResponse.json({
        success: true,
        data,
        message: 'Public blogs retrieved',
      })
    }
    if (method === 'GET' && path.length === 3 && path[0] === 'public' && path[1] === 'blogs') {
      const data = await queryPublicBlogBySlug(
        path[2],
        request.nextUrl.searchParams.get('previewToken') || undefined
      )
      return NextResponse.json({
        success: true,
        data,
        message: 'Article retrieved',
      })
    }
    if (key === 'GET /public/categories') {
      const data = await queryPublicCategories()
      return NextResponse.json({
        success: true,
        data,
        message: 'Public categories retrieved',
      })
    }
    if (
      method === 'GET' &&
      path.length === 3 &&
      path[0] === 'public' &&
      path[1] === 'categories'
    ) {
      const page = Math.max(1, Number(request.nextUrl.searchParams.get('page')) || 1)
      const data = await queryPublicCategoryBySlug(path[2], page)
      return NextResponse.json({
        success: true,
        data,
        message: 'Category blogs retrieved',
      })
    }
    if (key === 'GET /public/tags') {
      const data = await queryPublicTags()
      return NextResponse.json({
        success: true,
        data,
        message: 'Tags retrieved',
      })
    }
    if (key === 'GET /public/settings') {
      const data = await queryPublicSettings()
      return NextResponse.json({
        success: true,
        data,
        message: 'Public settings retrieved',
      })
    }
    if (key === 'GET /public/sitemap-entries') {
      const data = await querySitemapEntries()
      return NextResponse.json({
        success: true,
        data,
        message: 'Indexable sitemap entries retrieved',
      })
    }
    if (key === 'GET /public/website-images') {
      const images = await queryPublicWebsiteImagesMap()
      return NextResponse.json({
        success: true,
        data: { images },
        message: 'Public website image registry retrieved',
      })
    }

    return NextResponse.json(
      { success: false, message: `Route not found: ${key}` },
      { status: 404 }
    )
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode }
      )
    }

    const msg = error instanceof Error ? error.message : 'Internal server error'
    console.error(`[api/backend] ${key} failed:`, msg)
    return NextResponse.json(
      { success: false, message: msg },
      { status: 500 }
    )
  }
}

export const GET = dispatch
export const POST = dispatch
export const PUT = dispatch
export const PATCH = dispatch
export const DELETE = dispatch

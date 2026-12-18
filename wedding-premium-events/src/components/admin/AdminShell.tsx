'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  FolderTree,
  Tags,
  Image as ImageIcon,
  Images,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react'
import { clientApiFetch, type AdminUser } from '@/lib/api'

const navLinks = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/blogs', label: 'All Blogs', icon: FileText },
  { href: '/admin/blogs/create', label: 'Create Blog', icon: PlusCircle },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/tags', label: 'Tags', icon: Tags },
  { href: '/admin/media', label: 'Media Library', icon: ImageIcon },
  { href: '/admin/website-images', label: 'Website Image Management', icon: Images },
  { href: '/admin/settings', label: 'SEO Settings', icon: Settings },
]

export default function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string
  subtitle?: string
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [admin, setAdmin] = useState<AdminUser | null>(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    let active = true
    clientApiFetch<{ user: AdminUser }>('/admin/auth/me')
      .then((res) => {
        if (!active) return
        setAdmin(res.data.user)
        setCheckingAuth(false)
      })
      .catch(() => {
        if (!active) return
        router.replace('/admin/login')
      })

    return () => {
      active = false
    }
  }, [router])

  const handleLogout = async () => {
    try {
      await clientApiFetch('/admin/auth/logout', { method: 'POST' })
    } finally {
      router.replace('/admin/login')
    }
  }

  if (checkingAuth) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: 'var(--ivory)' }}
      >
        <div className="text-center">
          <div
            className="h-10 w-10 rounded-full border-4 border-t-transparent animate-spin mx-auto mb-3"
            style={{ borderColor: 'var(--crimson) transparent var(--gold) transparent' }}
          />
          <p className="text-xs uppercase tracking-widest" style={{ color: 'var(--gold)' }}>
            Verifying Admin Session...
          </p>
        </div>
      </div>
    )
  }

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-white/10 flex items-center gap-3">
        <img
          src="/image.png"
          alt="Great Popular Band"
          className="h-10 w-10 rounded-full object-cover border border-[#b8933f]/50"
        />
        <div>
          <p
            className="text-sm font-bold text-white leading-tight"
            style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
          >
            Great Popular Band
          </p>
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#e8c96e]">
            SEO Blog Admin
          </p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {navLinks.map((item) => {
          const Icon = item.icon
          const active =
            pathname === item.href ||
            (item.href === '/admin/blogs' && pathname.startsWith('/admin/blogs/edit'))
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                active
                  ? 'bg-[#b8933f] text-[#1a0a0a] shadow-sm font-semibold'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2.5">
        <Link
          href="/blog"
          target="_blank"
          className="flex items-center justify-center gap-2 w-full rounded-xl py-2.5 text-xs font-semibold text-[#f5e8c8] bg-white/10 hover:bg-white/15 transition"
        >
          View Live Blog <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <div className="px-2 pt-1">
          <p className="text-xs font-semibold text-white truncate">{admin?.name}</p>
          <p className="text-[11px] text-white/55 truncate">{admin?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full rounded-xl py-2 text-xs font-semibold text-red-200 hover:bg-red-950/60 border border-white/10 transition"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex bg-[#f8f4ee]">
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:block w-64 flex-shrink-0 sticky top-0 h-screen"
        style={{ background: 'linear-gradient(175deg, #2a0e0e 0%, #1a0a0a 100%)' }}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className="relative z-10 w-64 h-full"
            style={{ background: 'linear-gradient(175deg, #2a0e0e 0%, #1a0a0a 100%)' }}
          >
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="absolute top-4 right-3 text-white/75 hover:text-white p-1"
            >
              <X className="h-5 w-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[#b8933f]/20 px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg border border-[#b8933f]/30 text-[#4a0e0e]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1
                className="text-xl sm:text-2xl font-bold"
                style={{
                  fontFamily: 'var(--font-playfair), Playfair Display, serif',
                  color: 'var(--maroon)',
                }}
              >
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs sm:text-sm text-[#5c3a2a] mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>

          {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  )
}

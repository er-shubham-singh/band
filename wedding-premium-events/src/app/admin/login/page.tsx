'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Lock, Mail, User, ShieldCheck } from 'lucide-react'
import { clientApiFetch } from '@/lib/api'

export default function AdminLoginPage() {
  const router = useRouter()
  const [needsSetup, setNeedsSetup] = useState(false)
  const [requiresSecret, setRequiresSecret] = useState(false)
  const [loadingStatus, setLoadingStatus] = useState(true)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [bootstrapSecret, setBootstrapSecret] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    clientApiFetch('/admin/auth/me')
      .then(() => {
        router.replace('/admin/dashboard')
      })
      .catch(() => {
        clientApiFetch<{ needsSetup: boolean; requiresBootstrapSecret: boolean }>(
          '/admin/auth/status'
        )
          .then((res) => {
            setNeedsSetup(res.data.needsSetup)
            setRequiresSecret(res.data.requiresBootstrapSecret)
          })
          .catch(() => {})
          .finally(() => setLoadingStatus(false))
      })
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      if (needsSetup) {
        await clientApiFetch('/admin/auth/bootstrap', {
          method: 'POST',
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
            bootstrapSecret: bootstrapSecret.trim() || undefined,
          }),
        })
      } else {
        await clientApiFetch('/admin/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        })
      }
      router.replace('/admin/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, #4a0e0e 0%, #240808 55%, #1a0a0a 100%)',
      }}
    >
      <div className="w-full max-w-md rounded-3xl bg-[#fdf8f1] p-8 sm:p-10 shadow-2xl border border-[#b8933f]/30">
        <div className="text-center mb-7">
          <img
            src="/image.png"
            alt="Great Popular Band"
            className="h-14 w-14 rounded-full object-cover mx-auto mb-3 border-2 border-[#b8933f]"
          />
          <p className="section-label">Great Popular Band</p>
          <h1
            className="text-2xl font-bold mt-1"
            style={{
              fontFamily: 'var(--font-playfair), Playfair Display, serif',
              color: 'var(--maroon)',
            }}
          >
            {needsSetup ? 'Initialize Admin Account' : 'Admin Blog Sign In'}
          </h1>
          <p className="text-xs text-[#5c3a2a] mt-1">
            {needsSetup
              ? 'No admin exists yet. Create your initial administrator account.'
              : 'Sign in to manage wedding articles, categories, media, and SEO.'}
          </p>
        </div>

        {loadingStatus ? (
          <p className="text-center text-sm text-slate-500 py-8">
            Checking authentication service...
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700 font-medium">
                {error}
              </div>
            )}

            {needsSetup && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1.5">
                  Admin Name
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-[#b8933f] absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Great Popular Band Admin"
                    className="w-full rounded-xl border border-[#b8933f]/30 bg-white pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#9b1c1c]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-[#b8933f] absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@greatpopularband.com"
                  className="w-full rounded-xl border border-[#b8933f]/30 bg-white pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#9b1c1c]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-[#b8933f] absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={needsSetup ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#b8933f]/30 bg-white pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#9b1c1c]"
                />
              </div>
            </div>

            {needsSetup && requiresSecret && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1.5">
                  Bootstrap Secret
                </label>
                <div className="relative">
                  <ShieldCheck className="h-4 w-4 text-[#b8933f] absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    value={bootstrapSecret}
                    onChange={(e) => setBootstrapSecret(e.target.value)}
                    placeholder="ADMIN_BOOTSTRAP_SECRET"
                    className="w-full rounded-xl border border-[#b8933f]/30 bg-white pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#9b1c1c]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-gold w-full text-center mt-2 disabled:opacity-50"
            >
              {submitting
                ? 'Please wait...'
                : needsSetup
                ? 'Create Admin & Enter Dashboard'
                : 'Sign In to Dashboard'}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs font-medium text-[#9b1c1c] hover:underline">
            ← Back to Great Popular Band Website
          </Link>
        </div>
      </div>
    </div>
  )
}

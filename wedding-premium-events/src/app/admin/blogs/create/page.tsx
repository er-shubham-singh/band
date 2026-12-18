'use client'

import React from 'react'
import AdminShell from '@/components/admin/AdminShell'
import BlogEditorForm from '@/components/admin/BlogEditorForm'

export default function AdminCreateBlogPage() {
  return (
    <AdminShell
      title="Create Blog Article"
      subtitle="Write, optimize for search engines, preview, schedule, or publish"
    >
      <BlogEditorForm />
    </AdminShell>
  )
}

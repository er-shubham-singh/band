'use client'

import React, { use } from 'react'
import AdminShell from '@/components/admin/AdminShell'
import BlogEditorForm from '@/components/admin/BlogEditorForm'

export default function AdminEditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)

  return (
    <AdminShell
      title="Edit Blog Article"
      subtitle="Update content, SEO metadata, schedule, or publication status"
    >
      <BlogEditorForm postId={id} />
    </AdminShell>
  )
}

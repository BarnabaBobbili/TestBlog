/**
 * Post Table Component
 *
 * Simple table for displaying blog posts with metrics.
 * Includes sorting and external link actions.
 */

'use client'

import Link from 'next/link'
import { ExternalLink } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import type { PostWithMetrics } from '@/lib/actions/admin/blog-management'

interface PostTableProps {
  posts: PostWithMetrics[]
}

export function PostTable({ posts }: PostTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10 bg-white/5">
      <table className="w-full">
        <thead className="border-b border-white/10 bg-white/5">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-400">
              Title
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-400">
              Published
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-400">
              Views
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-400">
              Likes
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-400">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {posts.map((post) => (
            <tr
              key={post._id}
              className="transition-colors hover:bg-white/5"
            >
              <td className="px-6 py-4">
                <div>
                  <div className="font-medium text-white">{post.title}</div>
                  <div className="text-sm text-gray-400">{post.slug.current}</div>
                </div>
              </td>
              <td className="px-6 py-4 text-sm text-gray-300">
                {formatDate(post.publishedAt)}
              </td>
              <td className="px-6 py-4 text-right text-sm font-medium text-white">
                {post.metrics?.views.toLocaleString() || 0}
              </td>
              <td className="px-6 py-4 text-right text-sm font-medium text-white">
                {post.metrics?.likes.toLocaleString() || 0}
              </td>
              <td className="px-6 py-4 text-right">
                <Link
                  href={`/blog/${post.slug.current}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-purple-400 hover:text-purple-300"
                >
                  View
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {posts.length === 0 && (
        <div className="py-12 text-center text-gray-400">
          No posts found
        </div>
      )}
    </div>
  )
}

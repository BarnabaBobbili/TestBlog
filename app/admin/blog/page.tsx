/**
 * Admin Blog Management Page
 *
 * View all blog posts with metrics.
 */

import { getAllPostsWithMetrics } from '@/lib/actions/admin/blog-management'
import { PostTable } from '@/components/admin/post-table'

export const dynamic = 'force-dynamic'

export default async function AdminBlogPage() {
  const response = await getAllPostsWithMetrics()
  const posts = response.data || []

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-playfair text-3xl font-bold text-white">
          Blog Posts
        </h1>
        <p className="mt-2 text-gray-400">
          Manage your blog posts and view performance metrics
        </p>
      </div>

      {/* Stats Summary */}
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-white/10 bg-white/5 p-4">
          <p className="text-sm text-gray-400">Total Posts</p>
          <p className="mt-1 text-2xl font-bold text-white">{posts.length}</p>
        </div>

        <div className="rounded-lg border border-white/10 bg-white/5 p-4">
          <p className="text-sm text-gray-400">Total Views</p>
          <p className="mt-1 text-2xl font-bold text-white">
            {posts.reduce((sum, p) => sum + (p.metrics?.views || 0), 0).toLocaleString()}
          </p>
        </div>

        <div className="rounded-lg border border-white/10 bg-white/5 p-4">
          <p className="text-sm text-gray-400">Total Likes</p>
          <p className="mt-1 text-2xl font-bold text-white">
            {posts.reduce((sum, p) => sum + (p.metrics?.likes || 0), 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Posts Table */}
      <PostTable posts={posts} />
    </div>
  )
}

/**
 * Admin Dashboard Page
 *
 * Overview with key statistics and recent activity.
 */

import { Eye, Heart, MessageSquare, FileText } from 'lucide-react'
import { getDashboardStats } from '@/lib/actions/admin/analytics'
import { getGuestbookStats } from '@/lib/actions/admin/guestbook-moderation'
import { StatCard } from '@/components/admin/stat-card'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  const [statsResponse, guestbookStatsResponse] = await Promise.all([
    getDashboardStats(),
    getGuestbookStats(),
  ])

  const stats = statsResponse.data || {
    totalPosts: 0,
    totalGuestbookEntries: 0,
    pendingEntries: 0,
    totalViews: 0,
    totalLikes: 0,
    recentActivity: [],
  }

  const guestbookStats = guestbookStatsResponse.data || {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-playfair text-3xl font-bold text-white">
          Dashboard Overview
        </h1>
        <p className="mt-2 text-gray-400">
          Monitor your site's performance and recent activity
        </p>
      </div>

      {/* Stats Grid */}
      <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Posts"
          value={stats.totalPosts}
          icon={FileText}
          animate
        />

        <StatCard
          title="Total Views"
          value={stats.totalViews}
          icon={Eye}
          animate
        />

        <StatCard
          title="Total Likes"
          value={stats.totalLikes}
          icon={Heart}
          animate
        />

        <Link href="/admin/guestbook?filter=PENDING">
          <StatCard
            title="Pending Entries"
            value={guestbookStats.pending}
            icon={MessageSquare}
            className="cursor-pointer hover:scale-105"
            animate
          />
        </Link>
      </div>

      {/* Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Activity */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">
            Recent Activity
          </h2>

          <div className="space-y-3">
            {stats.recentActivity.slice(0, 5).map((activity, index) => (
              <div
                key={index}
                className="flex items-start gap-3 rounded-lg bg-white/5 p-3"
              >
                <div className="rounded-full bg-purple-500/10 p-2">
                  <MessageSquare className="h-4 w-4 text-purple-400" aria-hidden="true" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-300">{activity.description}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {new Date(activity.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}

            {stats.recentActivity.length === 0 && (
              <p className="py-8 text-center text-gray-400">
                No recent activity
              </p>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">
            Guestbook Status
          </h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-white/5 p-4">
              <span className="text-sm text-gray-300">Total Entries</span>
              <span className="text-lg font-semibold text-white">
                {guestbookStats.total}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-yellow-500/10 p-4">
              <span className="text-sm text-yellow-300">Pending</span>
              <span className="text-lg font-semibold text-yellow-400">
                {guestbookStats.pending}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-green-500/10 p-4">
              <span className="text-sm text-green-300">Approved</span>
              <span className="text-lg font-semibold text-green-400">
                {guestbookStats.approved}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-red-500/10 p-4">
              <span className="text-sm text-red-300">Rejected</span>
              <span className="text-lg font-semibold text-red-400">
                {guestbookStats.rejected}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

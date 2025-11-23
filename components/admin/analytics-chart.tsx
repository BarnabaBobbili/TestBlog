/**
 * Analytics Chart Component
 *
 * Simple bar chart for displaying post analytics.
 * Uses basic CSS for visualization (recharts can be added later).
 */

'use client'

import type { PostAnalytics } from '@/lib/actions/admin/analytics'

interface AnalyticsChartProps {
  data: PostAnalytics[]
  title?: string
}

export function AnalyticsChart({ data, title = 'Post Performance' }: AnalyticsChartProps) {
  const maxValue = Math.max(...data.map((d) => d.views + d.likes))

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-6">
      <h3 className="mb-6 text-lg font-semibold text-white">{title}</h3>

      <div className="space-y-4">
        {data.slice(0, 10).map((post) => {
          const totalEngagement = post.views + post.likes
          const barWidth = (totalEngagement / maxValue) * 100

          return (
            <div key={post.slug}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-white">
                  {post.title.length > 40
                    ? `${post.title.substring(0, 40)}...`
                    : post.title}
                </span>
                <span className="text-sm text-gray-400">
                  {totalEngagement.toLocaleString()}
                </span>
              </div>

              <div className="relative h-8 overflow-hidden rounded-lg bg-white/5">
                <div
                  className="absolute inset-y-0 left-0 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 transition-all duration-500"
                  style={{ width: `${barWidth}%` }}
                />

                <div className="absolute inset-0 flex items-center px-3 text-xs">
                  <span className="text-gray-300">
                    {post.views} views, {post.likes} likes
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {data.length === 0 && (
        <div className="py-12 text-center text-gray-400">
          No data available
        </div>
      )}
    </div>
  )
}

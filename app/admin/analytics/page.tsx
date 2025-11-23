/**
 * Admin Analytics Page
 *
 * View detailed analytics and insights.
 */

import { getPostAnalytics } from '@/lib/actions/admin/analytics'
import { AnalyticsChart } from '@/components/admin/analytics-chart'

export const dynamic = 'force-dynamic'

export default async function AdminAnalyticsPage() {
  const response = await getPostAnalytics()
  const analytics = response.data || []

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-playfair text-3xl font-bold text-white">
          Analytics
        </h1>
        <p className="mt-2 text-gray-400">
          Detailed insights into your content performance
        </p>
      </div>

      {/* Analytics Chart */}
      <AnalyticsChart
        data={analytics}
        title="Top Performing Posts"
      />

      {/* Detailed Table */}
      <div className="mt-8 overflow-x-auto rounded-xl border border-white/10 bg-white/5">
        <table className="w-full">
          <thead className="border-b border-white/10 bg-white/5">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-400">
                Post
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-400">
                Views
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-400">
                Likes
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-400">
                Engagement
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {analytics.map((post) => (
              <tr key={post.slug} className="transition-colors hover:bg-white/5">
                <td className="px-6 py-4">
                  <div className="font-medium text-white">{post.title}</div>
                  <div className="text-sm text-gray-400">{post.slug}</div>
                </td>
                <td className="px-6 py-4 text-right text-sm text-gray-300">
                  {post.views.toLocaleString()}
                </td>
                <td className="px-6 py-4 text-right text-sm text-gray-300">
                  {post.likes.toLocaleString()}
                </td>
                <td className="px-6 py-4 text-right text-sm font-medium text-white">
                  {post.engagement.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {analytics.length === 0 && (
          <div className="py-12 text-center text-gray-400">
            No data available
          </div>
        )}
      </div>
    </div>
  )
}

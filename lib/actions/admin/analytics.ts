/**
 * Server Actions: Analytics
 *
 * Provides aggregated analytics data for the admin dashboard.
 * Includes overview stats, trends, and insights.
 */

'use server'

import { requireAdmin } from '@/lib/auth/check-admin'
import { getAllPosts } from '@/lib/sanity/client'
import db from '@/lib/db'
import { handleActionError, type ActionResponse } from '@/lib/utils/errors'

export type DashboardStats = {
  totalPosts: number
  totalGuestbookEntries: number
  pendingEntries: number
  totalViews: number
  totalLikes: number
  recentActivity: Array<{
    type: 'post_view' | 'post_like' | 'guestbook_entry'
    description: string
    timestamp: Date
  }>
}

export type PostAnalytics = {
  slug: string
  title: string
  views: number
  likes: number
  engagement: number
  publishedAt: string
}

export type TimeSeriesData = {
  date: string
  views: number
  likes: number
  entries: number
}

/**
 * Gets comprehensive dashboard statistics
 *
 * @returns ActionResponse with dashboard stats
 */
export async function getDashboardStats(): Promise<
  ActionResponse<DashboardStats>
> {
  try {
    await requireAdmin()

    // Fetch data in parallel
    const [totalPosts, totalEntries, pendingEntries, metricsSum, recentEntries] =
      await Promise.all([
        // Count posts from Sanity
        getAllPosts().then((posts) => posts.length),

        // Count guestbook entries
        db.guestbookEntry.count(),

        // Count pending entries
        db.guestbookEntry.count({ where: { status: 'PENDING' } }),

        // Sum all views and likes
        db.postMetric.aggregate({
          _sum: { views: true, likes: true },
        }),

        // Get recent guestbook entries
        db.guestbookEntry.findMany({
          take: 5,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            authorName: true,
            createdAt: true,
          },
        }),
      ])

    // Build recent activity feed
    const recentActivity = recentEntries.map((entry) => ({
      type: 'guestbook_entry' as const,
      description: `${entry.authorName} signed the guestbook`,
      timestamp: entry.createdAt,
    }))

    return {
      success: true,
      data: {
        totalPosts,
        totalGuestbookEntries: totalEntries,
        pendingEntries,
        totalViews: metricsSum._sum.views ?? 0,
        totalLikes: metricsSum._sum.likes ?? 0,
        recentActivity,
      },
    }
  } catch (error) {
    return handleActionError(error)
  }
}

/**
 * Gets analytics data for all posts
 *
 * @returns ActionResponse with post analytics
 */
export async function getPostAnalytics(): Promise<
  ActionResponse<PostAnalytics[]>
> {
  try {
    await requireAdmin()

    // Fetch posts from Sanity
    const posts = await getAllPosts()

    // Fetch metrics from database
    const metrics = await db.postMetric.findMany()

    // Merge and calculate engagement
    const analytics: PostAnalytics[] = posts.map((post) => {
      const postMetrics = metrics.find((m) => m.slug === post.slug.current)

      const views = postMetrics?.views ?? 0
      const likes = postMetrics?.likes ?? 0

      return {
        slug: post.slug.current,
        title: post.title,
        views,
        likes,
        engagement: views + likes * 2, // Weighted engagement score
        publishedAt: post.publishedAt,
      }
    })

    // Sort by engagement
    analytics.sort((a, b) => b.engagement - a.engagement)

    return {
      success: true,
      data: analytics,
    }
  } catch (error) {
    return handleActionError(error)
  }
}

/**
 * Gets time series data for charts
 * Note: This is a simplified version. In production, you'd track daily metrics.
 *
 * @param days - Number of days to include (default: 30)
 * @returns ActionResponse with time series data
 */
export async function getTimeSeriesData(
  days: number = 30
): Promise<ActionResponse<TimeSeriesData[]>> {
  try {
    await requireAdmin()

    // Generate date range
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    // Fetch guestbook entries in date range
    const entries = await db.guestbookEntry.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        createdAt: true,
      },
    })

    // Group by date
    const dataByDate: Record<string, TimeSeriesData> = {}

    // Initialize all dates with zero values
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateKey = d.toISOString().split('T')[0]
      dataByDate[dateKey] = {
        date: dateKey,
        views: 0,
        likes: 0,
        entries: 0,
      }
    }

    // Count entries per date
    entries.forEach((entry) => {
      const dateKey = entry.createdAt.toISOString().split('T')[0]
      if (dataByDate[dateKey]) {
        dataByDate[dateKey].entries++
      }
    })

    // Convert to array and sort by date
    const timeSeriesData = Object.values(dataByDate).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    )

    return {
      success: true,
      data: timeSeriesData,
    }
  } catch (error) {
    return handleActionError(error)
  }
}

/**
 * Exports guestbook entries as CSV
 *
 * @returns ActionResponse with CSV string
 */
export async function exportGuestbookCSV(): Promise<ActionResponse<string>> {
  try {
    await requireAdmin()

    const entries = await db.guestbookEntry.findMany({
      orderBy: { createdAt: 'desc' },
    })

    // Generate CSV
    const headers = [
      'ID',
      'Author',
      'Message',
      'Status',
      'Created At',
      'Reviewed By',
      'Reviewed At',
      'Admin Notes',
    ]

    const rows = entries.map((entry) => [
      entry.id,
      entry.authorName,
      `"${entry.message.replace(/"/g, '""')}"`, // Escape quotes
      entry.status,
      entry.createdAt.toISOString(),
      entry.reviewedBy || '',
      entry.reviewedAt?.toISOString() || '',
      entry.adminNotes ? `"${entry.adminNotes.replace(/"/g, '""')}"` : '',
    ])

    const csv = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\n')

    return {
      success: true,
      data: csv,
    }
  } catch (error) {
    return handleActionError(error)
  }
}

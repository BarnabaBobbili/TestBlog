/**
 * Server Actions: Blog Management
 *
 * Admin operations for managing blog posts and their metrics.
 * Combines data from Sanity CMS and Prisma database.
 */

'use server'

import { requireAdmin } from '@/lib/auth/check-admin'
import { getAllPosts, type SanityPost } from '@/lib/sanity/client'
import db from '@/lib/db'
import { handleActionError, type ActionResponse } from '@/lib/utils/errors'

export type PostWithMetrics = SanityPost & {
  metrics: {
    views: number
    likes: number
    createdAt: Date
    updatedAt: Date
  } | null
}

/**
 * Fetches all blog posts with their metrics
 * Combines Sanity CMS data with Prisma metrics
 *
 * @returns ActionResponse with array of posts with metrics
 */
export async function getAllPostsWithMetrics(): Promise<
  ActionResponse<PostWithMetrics[]>
> {
  try {
    await requireAdmin()

    // Fetch posts from Sanity
    const posts = await getAllPosts()

    // Fetch all metrics from database
    const metrics = await db.postMetric.findMany()

    // Merge data: posts + views/likes
    const postsWithMetrics: PostWithMetrics[] = posts.map((post) => {
      const postMetrics = metrics.find((m) => m.slug === post.slug.current)

      return {
        ...post,
        metrics: postMetrics
          ? {
              views: postMetrics.views,
              likes: postMetrics.likes,
              createdAt: postMetrics.createdAt,
              updatedAt: postMetrics.updatedAt,
            }
          : null,
      }
    })

    // Sort by total engagement (views + likes)
    postsWithMetrics.sort((a, b) => {
      const engagementA = (a.metrics?.views || 0) + (a.metrics?.likes || 0)
      const engagementB = (b.metrics?.views || 0) + (b.metrics?.likes || 0)
      return engagementB - engagementA
    })

    return {
      success: true,
      data: postsWithMetrics,
    }
  } catch (error) {
    return handleActionError(error)
  }
}

/**
 * Gets top performing posts by views
 *
 * @param limit - Number of posts to return (default: 10)
 * @returns ActionResponse with top posts
 */
export async function getTopPostsByViews(
  limit: number = 10
): Promise<ActionResponse<PostWithMetrics[]>> {
  try {
    await requireAdmin()

    const result = await getAllPostsWithMetrics()

    if (!result.success || !result.data) {
      return result
    }

    // Sort by views and take top N
    const topPosts = result.data
      .sort((a, b) => (b.metrics?.views || 0) - (a.metrics?.views || 0))
      .slice(0, limit)

    return {
      success: true,
      data: topPosts,
    }
  } catch (error) {
    return handleActionError(error)
  }
}

/**
 * Gets top performing posts by likes
 *
 * @param limit - Number of posts to return (default: 10)
 * @returns ActionResponse with top posts
 */
export async function getTopPostsByLikes(
  limit: number = 10
): Promise<ActionResponse<PostWithMetrics[]>> {
  try {
    await requireAdmin()

    const result = await getAllPostsWithMetrics()

    if (!result.success || !result.data) {
      return result
    }

    // Sort by likes and take top N
    const topPosts = result.data
      .sort((a, b) => (b.metrics?.likes || 0) - (a.metrics?.likes || 0))
      .slice(0, limit)

    return {
      success: true,
      data: topPosts,
    }
  } catch (error) {
    return handleActionError(error)
  }
}

/**
 * Gets detailed metrics for a specific post
 *
 * @param slug - Post slug
 * @returns ActionResponse with post metrics including like history
 */
export async function getPostDetailedMetrics(slug: string): Promise<
  ActionResponse<{
    views: number
    likes: number
    likeHistory: Array<{ userId: string; createdAt: Date }>
  }>
> {
  try {
    await requireAdmin()

    const metric = await db.postMetric.findUnique({
      where: { slug },
      include: {
        postLikes: {
          select: {
            userId: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    })

    if (!metric) {
      return {
        success: true,
        data: {
          views: 0,
          likes: 0,
          likeHistory: [],
        },
      }
    }

    return {
      success: true,
      data: {
        views: metric.views,
        likes: metric.likes,
        likeHistory: metric.postLikes,
      },
    }
  } catch (error) {
    return handleActionError(error)
  }
}

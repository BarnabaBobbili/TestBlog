/**
 * Server Actions: Post Metrics
 *
 * Handles view tracking and like functionality for blog posts.
 * Integrates with Clerk for authentication and Prisma for data persistence.
 */

'use server'

import { auth } from '@clerk/nextjs/server'
import db from '@/lib/db'
import { handleActionError, type ActionResponse } from '@/lib/utils/errors'
import { revalidatePath } from 'next/cache'

export type PostMetrics = {
  slug: string
  views: number
  likes: number
  hasLiked: boolean // Whether current user has liked this post
}

/**
 * Increments view count for a blog post
 * Creates PostMetric record if it doesn't exist
 *
 * @param slug - Post slug from Sanity
 * @returns ActionResponse with updated metrics
 */
export async function incrementPostViews(
  slug: string
): Promise<ActionResponse<PostMetrics>> {
  try {
    // Upsert: Create if doesn't exist, increment if exists
    const metric = await db.postMetric.upsert({
      where: { slug },
      create: {
        slug,
        views: 1,
        likes: 0,
      },
      update: {
        views: {
          increment: 1,
        },
      },
    })

    // Check if current user has liked this post
    const { userId } = auth()
    let hasLiked = false

    if (userId) {
      const existingLike = await db.postLike.findUnique({
        where: {
          postMetricId_userId: {
            postMetricId: metric.id,
            userId,
          },
        },
      })
      hasLiked = !!existingLike
    }

    return {
      success: true,
      data: {
        slug: metric.slug,
        views: metric.views,
        likes: metric.likes,
        hasLiked,
      },
    }
  } catch (error) {
    return handleActionError(error)
  }
}

/**
 * Toggles like for a blog post
 * Requires authentication
 *
 * @param slug - Post slug from Sanity
 * @returns ActionResponse with updated metrics
 */
export async function togglePostLike(
  slug: string
): Promise<ActionResponse<PostMetrics>> {
  try {
    const { userId } = auth()

    if (!userId) {
      return {
        success: false,
        error: 'You must be signed in to like posts',
      }
    }

    // Get or create post metric
    const metric = await db.postMetric.upsert({
      where: { slug },
      create: {
        slug,
        views: 0,
        likes: 0,
      },
      update: {},
    })

    // Check if user already liked this post
    const existingLike = await db.postLike.findUnique({
      where: {
        postMetricId_userId: {
          postMetricId: metric.id,
          userId,
        },
      },
    })

    let hasLiked: boolean

    if (existingLike) {
      // Unlike: Delete like and decrement count
      await db.$transaction([
        db.postLike.delete({
          where: { id: existingLike.id },
        }),
        db.postMetric.update({
          where: { id: metric.id },
          data: {
            likes: {
              decrement: 1,
            },
          },
        }),
      ])
      hasLiked = false
    } else {
      // Like: Create like and increment count
      await db.$transaction([
        db.postLike.create({
          data: {
            postMetricId: metric.id,
            userId,
          },
        }),
        db.postMetric.update({
          where: { id: metric.id },
          data: {
            likes: {
              increment: 1,
            },
          },
        }),
      ])
      hasLiked = true
    }

    // Fetch updated metrics
    const updatedMetric = await db.postMetric.findUnique({
      where: { id: metric.id },
    })

    revalidatePath(`/blog/${slug}`)

    return {
      success: true,
      data: {
        slug,
        views: updatedMetric!.views,
        likes: updatedMetric!.likes,
        hasLiked,
      },
    }
  } catch (error) {
    return handleActionError(error)
  }
}

/**
 * Fetches metrics for a blog post
 *
 * @param slug - Post slug from Sanity
 * @returns ActionResponse with metrics
 */
export async function getPostMetrics(
  slug: string
): Promise<ActionResponse<PostMetrics>> {
  try {
    const metric = await db.postMetric.findUnique({
      where: { slug },
    })

    const { userId } = auth()
    let hasLiked = false

    if (metric && userId) {
      const existingLike = await db.postLike.findUnique({
        where: {
          postMetricId_userId: {
            postMetricId: metric.id,
            userId,
          },
        },
      })
      hasLiked = !!existingLike
    }

    return {
      success: true,
      data: {
        slug,
        views: metric?.views || 0,
        likes: metric?.likes || 0,
        hasLiked,
      },
    }
  } catch (error) {
    return handleActionError(error)
  }
}

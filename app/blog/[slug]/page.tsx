/**
 * Blog Post Page
 *
 * Features:
 * - Fetch post from Sanity by slug
 * - Render markdown content via MDXRemote with custom components
 * - Track view count on page load
 * - Floating like button with confetti animation
 * - ISR for performance
 */

import { notFound } from 'next/navigation'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { getPostBySlug, getAllPosts, urlFor } from '@/lib/sanity/client'
import { incrementPostViews, getPostMetrics } from '@/lib/actions/post-metrics'
import { MDXComponents } from '@/components/mdx/MDXComponents'
import { LikeButton } from '@/components/ui/like-button'
import { formatDate, getReadingTime } from '@/lib/utils'
import { Eye } from 'lucide-react'

export const dynamic = 'force-dynamic' // Force dynamic rendering for now

interface BlogPostPageProps {
  params: {
    slug: string
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const post = await getPostBySlug(params.slug)

  if (!post) {
    notFound()
  }

  // Increment view count (non-blocking)
  incrementPostViews(params.slug)

  // Get current metrics
  const metricsResponse = await getPostMetrics(params.slug)
  const metrics = metricsResponse.data || {
    slug: params.slug,
    views: 0,
    likes: 0,
    hasLiked: false,
  }

  const readingTime = getReadingTime(post.content)

  return (
    <article className="container mx-auto max-w-4xl px-4">
      {/* Header */}
      <header className="mb-12">
        {/* Meta information */}
        <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-gray-400">
          <time dateTime={post.publishedAt}>
            {formatDate(post.publishedAt)}
          </time>
          <span>•</span>
          <span>{readingTime}</span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span aria-label={`${metrics.views} views`}>{metrics.views} views</span>
          </span>
        </div>

        {/* Title */}
        <h1 className="font-playfair mb-6 text-5xl font-bold tracking-tight text-white md:text-6xl">
          {post.title}
        </h1>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-xl text-gray-300">{post.excerpt}</p>
        )}

        {/* Featured image */}
        {post.mainImage && (
          <div className="mt-8 overflow-hidden rounded-xl">
            <img
              src={urlFor(post.mainImage.asset).width(1200).height(630).url()}
              alt={post.mainImage.alt}
              className="h-auto w-full"
            />
          </div>
        )}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-purple-500/10 px-4 py-2 text-sm text-purple-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* MDX Content */}
      <div className="prose prose-invert prose-lg max-w-none">
        <MDXRemote source={post.content} components={MDXComponents} />
      </div>

      {/* Floating Like Button */}
      <LikeButton
        slug={params.slug}
        initialLikes={metrics.likes}
        initialHasLiked={metrics.hasLiked}
      />

      {/* Footer */}
      <footer className="mt-20 border-t border-white/10 pt-8">
        <p className="text-center text-gray-400">
          Thank you for reading! If you enjoyed this post, consider signing my{' '}
          <a href="/guestbook" className="text-purple-400 hover:underline">
            guestbook
          </a>
          .
        </p>
      </footer>
    </article>
  )
}

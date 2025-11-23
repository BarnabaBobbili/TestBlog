/**
 * Blog Index Page
 *
 * Displays all blog posts in a grid layout.
 */

import Link from 'next/link'
import { getAllPosts, urlFor } from '@/lib/sanity/client'
import { SpotlightCard } from '@/components/ui/spotlight-card'
import { formatDate } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export default async function BlogPage() {
  const posts = await getAllPosts()

  return (
    <div className="container mx-auto max-w-6xl px-4">
      <header className="mb-12">
        <h1 className="font-playfair mb-4 text-5xl font-bold text-white md:text-6xl">
          Blog
        </h1>
        <p className="text-xl text-gray-300">
          Thoughts on web development, design, and technology.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link key={post._id} href={`/blog/${post.slug.current}`}>
            <SpotlightCard>
              {post.mainImage && (
                <div className="mb-4 aspect-video overflow-hidden rounded-lg">
                  <img
                    src={urlFor(post.mainImage.asset).width(400).height(225).url()}
                    alt={post.mainImage.alt}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              )}

              <time className="mb-2 block text-sm text-gray-400">
                {formatDate(post.publishedAt)}
              </time>

              <h2 className="font-playfair mb-2 text-xl font-semibold text-white">
                {post.title}
              </h2>

              {post.excerpt && (
                <p className="line-clamp-2 text-gray-400">{post.excerpt}</p>
              )}

              {post.tags && post.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {post.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-purple-500/10 px-3 py-1 text-xs text-purple-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </SpotlightCard>
          </Link>
        ))}
      </div>
    </div>
  )
}

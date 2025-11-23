/**
 * Home Page
 *
 * Features:
 * - Hero section with animated gradient background
 * - Bento Grid layout for project showcases
 * - Latest 3 blog posts with hover effects
 */

import Link from 'next/link'
import { ArrowRight, Github, Twitter, Linkedin } from 'lucide-react'
import { getLatestPosts, urlFor } from '@/lib/sanity/client'
import { SpotlightCard } from '@/components/ui/spotlight-card'
import { MagneticButton } from '@/components/ui/magnetic-button'
import { formatDate } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const latestPosts = await getLatestPosts(3)

  return (
    <div className="container mx-auto max-w-6xl px-4">
      {/* Hero Section */}
      <section className="mb-20 flex min-h-[80vh] flex-col justify-center text-center">
        <h1 className="font-playfair mb-6 text-6xl font-bold tracking-tight text-white md:text-8xl">
          Welcome to My
          <br />
          <span className="bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
            Digital Space
          </span>
        </h1>

        <p className="mx-auto mb-8 max-w-2xl text-lg text-gray-300 md:text-xl">
          A full-stack developer crafting beautiful, accessible web experiences.
          Sharing insights on modern web development, design, and technology.
        </p>

        <div className="flex items-center justify-center gap-4">
          <Link href="/blog">
            <MagneticButton className="bg-purple-600 text-white hover:bg-purple-700">
              Read Blog
              <ArrowRight className="ml-2 h-4 w-4" />
            </MagneticButton>
          </Link>

          <Link href="/guestbook">
            <MagneticButton className="border border-white/20 bg-white/5 text-white hover:bg-white/10">
              Sign Guestbook
            </MagneticButton>
          </Link>
        </div>

        {/* Social Links */}
        <div className="mt-12 flex items-center justify-center gap-6">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 transition-colors hover:text-white"
            aria-label="GitHub"
          >
            <Github className="h-6 w-6" />
          </a>
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 transition-colors hover:text-white"
            aria-label="Twitter"
          >
            <Twitter className="h-6 w-6" />
          </a>
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 transition-colors hover:text-white"
            aria-label="LinkedIn"
          >
            <Linkedin className="h-6 w-6" />
          </a>
        </div>
      </section>

      {/* Latest Blog Posts */}
      <section className="mb-20">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="font-playfair text-4xl font-bold text-white">
            Latest Posts
          </h2>
          <Link
            href="/blog"
            className="flex items-center gap-2 text-purple-400 transition-colors hover:text-purple-300"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {latestPosts.map((post) => (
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

                <h3 className="font-playfair mb-2 text-xl font-semibold text-white">
                  {post.title}
                </h3>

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
      </section>

      {/* Bento Grid - Projects Showcase */}
      <section>
        <h2 className="font-playfair mb-8 text-4xl font-bold text-white">
          Featured Projects
        </h2>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Large featured project */}
          <div className="md:col-span-2 md:row-span-2">
            <SpotlightCard className="h-full">
              <div className="flex h-full flex-col justify-between">
                <div>
                  <h3 className="font-playfair mb-3 text-2xl font-semibold text-white">
                    E-Commerce Platform
                  </h3>
                  <p className="mb-4 text-gray-400">
                    A full-stack e-commerce solution with Next.js, Stripe, and PostgreSQL.
                    Features real-time inventory, secure checkout, and admin dashboard.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
                    Next.js
                  </span>
                  <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-300">
                    PostgreSQL
                  </span>
                  <span className="rounded-full bg-purple-500/10 px-3 py-1 text-xs text-purple-300">
                    Stripe
                  </span>
                </div>
              </div>
            </SpotlightCard>
          </div>

          {/* Smaller projects */}
          <SpotlightCard>
            <h3 className="font-playfair mb-2 text-xl font-semibold text-white">
              Task Manager
            </h3>
            <p className="mb-4 text-sm text-gray-400">
              Collaborative task management with real-time updates.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs text-orange-300">
                React
              </span>
              <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs text-red-300">
                Socket.io
              </span>
            </div>
          </SpotlightCard>

          <SpotlightCard>
            <h3 className="font-playfair mb-2 text-xl font-semibold text-white">
              Portfolio CMS
            </h3>
            <p className="mb-4 text-sm text-gray-400">
              Headless CMS for portfolio management with Sanity.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-pink-500/10 px-3 py-1 text-xs text-pink-300">
                Sanity
              </span>
              <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-xs text-yellow-300">
                TypeScript
              </span>
            </div>
          </SpotlightCard>

          <SpotlightCard>
            <h3 className="font-playfair mb-2 text-xl font-semibold text-white">
              Analytics Dashboard
            </h3>
            <p className="mb-4 text-sm text-gray-400">
              Real-time analytics with beautiful data visualizations.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-teal-500/10 px-3 py-1 text-xs text-teal-300">
                Chart.js
              </span>
              <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300">
                Redis
              </span>
            </div>
          </SpotlightCard>
        </div>
      </section>
    </div>
  )
}

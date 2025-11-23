/**
 * Sanity Client Configuration
 *
 * Provides a configured client for fetching data from Sanity CMS
 * with typed GROQ query helpers.
 */

import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'
import { SanityImageSource } from '@sanity/image-url/lib/types/types'

// Initialize Sanity client
export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  apiVersion: '2024-01-01',
  useCdn: true, // Use CDN for fast, cached responses
  token: process.env.SANITY_API_TOKEN, // Only needed for write operations
})

// Image URL builder for optimized image delivery
const builder = imageUrlBuilder(client)

/**
 * Generates an optimized image URL from Sanity image source
 */
export function urlFor(source: SanityImageSource) {
  return builder.image(source)
}

// TypeScript types for Sanity data

export interface SanityPost {
  _id: string
  title: string
  slug: {
    current: string
  }
  mainImage?: {
    asset: {
      _ref: string
    }
    alt: string
  }
  publishedAt: string
  excerpt?: string
  content: string
  tags?: string[]
}

/**
 * GROQ Query: Fetch all published posts
 */
export async function getAllPosts(): Promise<SanityPost[]> {
  const query = `*[_type == "post"] | order(publishedAt desc) {
    _id,
    title,
    slug,
    mainImage {
      asset,
      alt
    },
    publishedAt,
    excerpt,
    tags
  }`

  return client.fetch(query)
}

/**
 * GROQ Query: Fetch a single post by slug
 */
export async function getPostBySlug(slug: string): Promise<SanityPost | null> {
  const query = `*[_type == "post" && slug.current == $slug][0] {
    _id,
    title,
    slug,
    mainImage {
      asset,
      alt
    },
    publishedAt,
    excerpt,
    content,
    tags
  }`

  return client.fetch(query, { slug })
}

/**
 * GROQ Query: Fetch latest N posts for homepage
 */
export async function getLatestPosts(limit: number = 3): Promise<SanityPost[]> {
  const query = `*[_type == "post"] | order(publishedAt desc) [0...${limit}] {
    _id,
    title,
    slug,
    mainImage {
      asset,
      alt
    },
    publishedAt,
    excerpt,
    tags
  }`

  return client.fetch(query)
}

/**
 * Custom MDX Components
 *
 * React components injected into MDX content for enhanced interactivity.
 * Includes animated elements with accessibility support.
 */

'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * Animated heading with fade-in effect
 */
const AnimatedHeading = ({
  level,
  children,
  className,
}: {
  level: 1 | 2 | 3
  children: React.ReactNode
  className?: string
}) => {
  const Tag = `h${level}` as keyof JSX.IntrinsicElements

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="motion-reduce:transform-none motion-reduce:opacity-100"
    >
      <Tag className={cn('font-playfair', className)}>{children}</Tag>
    </motion.div>
  )
}

/**
 * Custom MDX component mappings
 */
export const MDXComponents = {
  // Headings with animations
  h1: (props: any) => (
    <AnimatedHeading
      level={1}
      className="mb-6 text-4xl font-bold tracking-tight text-white md:text-5xl"
      {...props}
    />
  ),
  h2: (props: any) => (
    <AnimatedHeading
      level={2}
      className="mb-4 mt-10 text-3xl font-semibold tracking-tight text-white"
      {...props}
    />
  ),
  h3: (props: any) => (
    <AnimatedHeading
      level={3}
      className="mb-3 mt-8 text-2xl font-semibold tracking-tight text-white"
      {...props}
    />
  ),

  // Paragraph with proper spacing
  p: (props: any) => (
    <motion.p
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3 }}
      className="mb-4 leading-7 text-gray-300 motion-reduce:opacity-100"
      {...props}
    />
  ),

  // Links with hover effect
  a: (props: any) => (
    <a
      className={cn(
        'font-medium text-purple-400 underline decoration-purple-400/30 underline-offset-4',
        'transition-all duration-200 hover:decoration-purple-400'
      )}
      target={props.href?.startsWith('http') ? '_blank' : undefined}
      rel={props.href?.startsWith('http') ? 'noopener noreferrer' : undefined}
      {...props}
    />
  ),

  // Code blocks with syntax highlighting placeholder
  code: (props: any) => {
    const isInline = !props.className

    if (isInline) {
      return (
        <code
          className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sm text-purple-300"
          {...props}
        />
      )
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="motion-reduce:opacity-100"
      >
        <code
          className={cn(
            'block overflow-x-auto rounded-lg bg-black/50 p-4 font-mono text-sm',
            'border border-white/10'
          )}
          {...props}
        />
      </motion.div>
    )
  },

  // Pre wrapper for code blocks
  pre: (props: any) => <div className="mb-6" {...props} />,

  // Blockquote with accent border
  blockquote: (props: any) => (
    <motion.blockquote
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className={cn(
        'my-6 border-l-4 border-purple-500 bg-purple-500/10 py-2 pl-6 pr-4',
        'italic text-gray-300 motion-reduce:translate-x-0'
      )}
      {...props}
    />
  ),

  // Unordered list
  ul: (props: any) => (
    <ul className="mb-6 ml-6 list-disc space-y-2 text-gray-300" {...props} />
  ),

  // Ordered list
  ol: (props: any) => (
    <ol className="mb-6 ml-6 list-decimal space-y-2 text-gray-300" {...props} />
  ),

  // List item
  li: (props: any) => <li className="leading-7" {...props} />,

  // Optimized images
  img: (props: any) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="my-8 overflow-hidden rounded-lg motion-reduce:scale-100"
    >
      <Image
        src={props.src}
        alt={props.alt || ''}
        width={800}
        height={600}
        className="h-auto w-full"
        {...props}
      />
    </motion.div>
  ),

  // Horizontal rule
  hr: () => (
    <hr className="my-8 border-t border-white/10" aria-hidden="true" />
  ),
}

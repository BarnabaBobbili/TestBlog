/**
 * Spotlight Card Component
 *
 * Card with border glow that follows cursor position.
 * Uses CSS custom properties and mousemove events.
 * Includes ARIA attributes for accessibility.
 */

'use client'

import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface SpotlightCardProps {
  children: React.ReactNode
  className?: string
  spotlightColor?: string
  href?: string
}

export function SpotlightCard({
  children,
  className,
  spotlightColor = '120, 119, 198', // RGB for purple spotlight
  href,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [opacity, setOpacity] = useState(0)

  /**
   * Updates spotlight position based on mouse coordinates
   */
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return

    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    // Update CSS custom properties for spotlight position
    cardRef.current.style.setProperty('--mouse-x', `${x}px`)
    cardRef.current.style.setProperty('--mouse-y', `${y}px`)
  }

  const content = (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={cn(
        'group relative overflow-hidden rounded-xl border border-white/10 bg-card p-6',
        'transition-colors duration-300',
        'motion-reduce:transform-none',
        className
      )}
      style={
        {
          '--spotlight-color': spotlightColor,
        } as React.CSSProperties
      }
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      {/* Spotlight effect overlay */}
      <div
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:opacity-0"
        style={{
          opacity,
          background: `
            radial-gradient(
              600px circle at var(--mouse-x) var(--mouse-y),
              rgba(var(--spotlight-color), 0.15),
              transparent 40%
            )
          `,
        }}
      />

      {/* Border glow */}
      <div
        className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:opacity-0"
        style={{
          opacity,
          background: `
            radial-gradient(
              300px circle at var(--mouse-x) var(--mouse-y),
              rgba(var(--spotlight-color), 0.4),
              transparent 40%
            )
          `,
          maskImage: `
            linear-gradient(black, black) content-box,
            linear-gradient(black, black)
          `,
          maskComposite: 'exclude',
          padding: '1px',
        }}
      />

      {/* Card content */}
      <div className="relative z-10">{children}</div>
    </motion.div>
  )

  // Wrap in link if href provided
  if (href) {
    return (
      <a
        href={href}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-xl"
        aria-label="View project details"
      >
        {content}
      </a>
    )
  }

  return content
}

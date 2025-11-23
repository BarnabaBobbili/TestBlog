/**
 * Magnetic Button Component
 *
 * Button that follows cursor on hover with smooth magnetic effect.
 * Uses Framer Motion's useMotionValue for performant animations.
 * Includes prefers-reduced-motion support for accessibility.
 */

'use client'

import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { cn } from '@/lib/utils'

interface MagneticButtonProps {
  children: React.ReactNode
  className?: string
  strength?: number
  onClick?: () => void
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
}

export function MagneticButton({
  children,
  className,
  strength = 0.3,
  onClick,
  disabled,
  type = 'button',
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null)

  // Motion values for cursor position
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  // Spring physics for smooth motion
  const springConfig = { damping: 20, stiffness: 300 }
  const springX = useSpring(x, springConfig)
  const springY = useSpring(y, springConfig)

  /**
   * Handles mouse movement to calculate magnetic offset
   */
  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!ref.current) return

    const rect = ref.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2

    // Calculate distance from center
    const distanceX = e.clientX - centerX
    const distanceY = e.clientY - centerY

    // Apply magnetic strength
    x.set(distanceX * strength)
    y.set(distanceY * strength)
  }

  /**
   * Resets position when cursor leaves
   */
  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.button
      ref={ref}
      type={type}
      onClick={onClick}
      disabled={disabled}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        x: springX,
        y: springY,
      }}
      className={cn(
        'relative inline-flex items-center justify-center rounded-lg px-6 py-3 font-medium',
        'transition-colors duration-200',
        // Disable animation for reduced motion
        'motion-reduce:transform-none',
        className
      )}
    >
      {children}
    </motion.button>
  )
}

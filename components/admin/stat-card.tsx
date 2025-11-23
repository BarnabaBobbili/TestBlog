/**
 * Stat Card Component
 *
 * Glassmorphism card displaying a statistic with optional trend.
 * Includes animated counter using Framer Motion.
 */

'use client'

import { motion, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: number
  icon: LucideIcon
  trend?: string
  trendUp?: boolean
  className?: string
  animate?: boolean
}

export function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  trendUp,
  className,
  animate = true,
}: StatCardProps) {
  const motionValue = useSpring(0, { stiffness: 75, damping: 15 })
  const displayValue = useTransform(motionValue, (latest) =>
    Math.round(latest).toLocaleString()
  )

  useEffect(() => {
    if (animate) {
      motionValue.set(value)
    }
  }, [value, motionValue, animate])

  return (
    <div
      className={cn(
        'rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-lg',
        'transition-all duration-200 hover:border-white/20 hover:bg-white/10',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-400">{title}</p>
          <motion.p className="mt-2 text-3xl font-bold text-white">
            {animate ? displayValue : value.toLocaleString()}
          </motion.p>

          {trend && (
            <p
              className={cn(
                'mt-2 text-sm',
                trendUp ? 'text-green-400' : 'text-red-400'
              )}
            >
              {trend}
            </p>
          )}
        </div>

        <div className="rounded-full bg-purple-500/10 p-3">
          <Icon className="h-6 w-6 text-purple-400" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}

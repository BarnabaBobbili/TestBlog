/**
 * Like Button Component
 *
 * Floating like button for blog posts with confetti animation.
 * Handles optimistic updates and rollback on error.
 */

'use client'

import { useState, useTransition } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart } from 'lucide-react'
import confetti from 'canvas-confetti'
import { togglePostLike } from '@/lib/actions/post-metrics'
import { cn } from '@/lib/utils'
import { useAuth } from '@clerk/nextjs'

interface LikeButtonProps {
  slug: string
  initialLikes: number
  initialHasLiked: boolean
}

export function LikeButton({
  slug,
  initialLikes,
  initialHasLiked,
}: LikeButtonProps) {
  const { isSignedIn } = useAuth()
  const [likes, setLikes] = useState(initialLikes)
  const [hasLiked, setHasLiked] = useState(initialHasLiked)
  const [isPending, startTransition] = useTransition()

  /**
   * Triggers confetti animation on like
   */
  const triggerConfetti = () => {
    const buttonElement = document.getElementById('like-button')
    if (!buttonElement) return

    const rect = buttonElement.getBoundingClientRect()
    const x = (rect.left + rect.width / 2) / window.innerWidth
    const y = (rect.top + rect.height / 2) / window.innerHeight

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { x, y },
      colors: ['#a855f7', '#ec4899', '#f43f5e'],
    })
  }

  /**
   * Handles like toggle with optimistic update
   */
  const handleLike = () => {
    if (!isSignedIn) {
      alert('Please sign in to like posts')
      return
    }

    // Optimistic update
    const previousLikes = likes
    const previousHasLiked = hasLiked

    setHasLiked(!hasLiked)
    setLikes(hasLiked ? likes - 1 : likes + 1)

    if (!hasLiked) {
      triggerConfetti()
    }

    // Server update
    startTransition(async () => {
      const result = await togglePostLike(slug)

      if (!result.success) {
        // Rollback on error
        setHasLiked(previousHasLiked)
        setLikes(previousLikes)
        alert(result.error || 'Failed to update like')
      } else if (result.data) {
        // Sync with server state
        setLikes(result.data.likes)
        setHasLiked(result.data.hasLiked)
      }
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-24 right-8 z-40"
    >
      <button
        id="like-button"
        onClick={handleLike}
        disabled={isPending}
        className={cn(
          'group flex flex-col items-center gap-2 rounded-full p-4',
          'border border-white/20 bg-black/40 backdrop-blur-lg',
          'transition-all duration-200',
          'hover:scale-110 hover:border-purple-500/50',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          hasLiked && 'border-pink-500/50 bg-pink-500/10'
        )}
        aria-label={hasLiked ? 'Unlike post' : 'Like post'}
        aria-pressed={hasLiked}
      >
        <motion.div
          whileTap={{ scale: 0.9 }}
          className="motion-reduce:transform-none"
        >
          <Heart
            className={cn(
              'h-6 w-6 transition-colors',
              hasLiked
                ? 'fill-pink-500 text-pink-500'
                : 'text-white/60 group-hover:text-pink-400'
            )}
            aria-hidden="true"
          />
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.span
            key={likes}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="text-sm font-medium text-white"
            aria-live="polite"
          >
            {likes}
          </motion.span>
        </AnimatePresence>
      </button>
    </motion.div>
  )
}

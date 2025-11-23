/**
 * Guestbook Entries Component
 *
 * Displays guestbook entries with staggered animations.
 */

'use client'

import { motion } from 'framer-motion'
import { formatDate } from '@/lib/utils'

interface Entry {
  id: string
  message: string
  authorName: string
  userId: string
  createdAt: Date
}

interface GuestbookEntriesProps {
  entries: Entry[]
}

export function GuestbookEntries({ entries }: GuestbookEntriesProps) {
  if (entries.length === 0) {
    return (
      <p className="text-center text-gray-400 py-12">
        No messages yet. Be the first to sign the guestbook!
      </p>
    )
  }

  return (
    <div className="space-y-4">
      {entries.map((entry, index) => (
        <motion.div
          key={entry.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05, duration: 0.3 }}
          className="rounded-lg border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
        >
          <div className="mb-2 flex items-center gap-2 text-sm">
            <span className="font-medium text-white">{entry.authorName}</span>
            <span className="text-gray-500">•</span>
            <time className="text-gray-400">
              {formatDate(entry.createdAt)}
            </time>
          </div>

          <p className="text-gray-300">{entry.message}</p>
        </motion.div>
      ))}
    </div>
  )
}

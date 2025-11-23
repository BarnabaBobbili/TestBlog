/**
 * Moderation Card Component
 *
 * Card for displaying and moderating guestbook entries.
 * Includes approve/reject/delete actions with optimistic updates.
 */

'use client'

import { useState, useTransition } from 'react'
import { motion } from 'framer-motion'
import { Check, X, Trash2 } from 'lucide-react'
import { moderateGuestbookEntry, deleteGuestbookEntryPermanently } from '@/lib/actions/admin/guestbook-moderation'
import { formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'
import type { GuestbookEntryWithDetails } from '@/lib/actions/admin/guestbook-moderation'
import toast from 'react-hot-toast'

interface ModerationCardProps {
  entry: GuestbookEntryWithDetails
  onUpdate?: () => void
}

export function ModerationCard({ entry, onUpdate }: ModerationCardProps) {
  const [isPending, startTransition] = useTransition()
  const [isDeleted, setIsDeleted] = useState(false)

  const handleModerate = (action: 'APPROVE' | 'REJECT') => {
    startTransition(async () => {
      const formData = new FormData()
      formData.append('entryId', entry.id)
      formData.append('action', action)

      const result = await moderateGuestbookEntry(formData)

      if (result.success) {
        toast.success(`Entry ${action.toLowerCase()}d successfully`)
        onUpdate?.()
      } else {
        toast.error(result.error || 'Failed to moderate entry')
      }
    })
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to permanently delete this entry?')) {
      return
    }

    startTransition(async () => {
      const result = await deleteGuestbookEntryPermanently(entry.id)

      if (result.success) {
        setIsDeleted(true)
        toast.success('Entry deleted successfully')
        setTimeout(() => onUpdate?.(), 300)
      } else {
        toast.error(result.error || 'Failed to delete entry')
      }
    })
  }

  if (isDeleted) {
    return null
  }

  const statusColors = {
    PENDING: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    APPROVED: 'bg-green-500/10 text-green-400 border-green-500/20',
    REJECTED: 'bg-red-500/10 text-red-400 border-red-500/20',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        'rounded-lg border bg-white/5 p-4 backdrop-blur-sm',
        'transition-all duration-200',
        isPending && 'opacity-50 pointer-events-none',
        statusColors[entry.status].includes('yellow') ? 'border-yellow-500/20' : 'border-white/10'
      )}
    >
      {/* Header */}
      <div className="mb-3 flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-white">{entry.authorName}</span>
            <span
              className={cn(
                'rounded-full border px-2 py-0.5 text-xs font-medium',
                statusColors[entry.status]
              )}
            >
              {entry.status}
            </span>
          </div>
          <time className="mt-1 block text-sm text-gray-400">
            {formatDate(entry.createdAt)}
          </time>
        </div>

        {/* Delete button */}
        <button
          onClick={handleDelete}
          disabled={isPending}
          className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
          aria-label="Delete entry"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Message */}
      <p className="mb-4 text-gray-300">{entry.message}</p>

      {/* Admin Notes */}
      {entry.adminNotes && (
        <div className="mb-4 rounded-lg bg-black/30 p-3">
          <p className="text-xs font-medium text-gray-400">Admin Notes:</p>
          <p className="mt-1 text-sm text-gray-300">{entry.adminNotes}</p>
        </div>
      )}

      {/* Actions (only show for pending entries) */}
      {entry.status === 'PENDING' && (
        <div className="flex gap-2">
          <button
            onClick={() => handleModerate('APPROVE')}
            disabled={isPending}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2',
              'bg-green-600 text-white transition-colors hover:bg-green-700',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            Approve
          </button>

          <button
            onClick={() => handleModerate('REJECT')}
            disabled={isPending}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2',
              'bg-red-600 text-white transition-colors hover:bg-red-700',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Reject
          </button>
        </div>
      )}

      {/* Review Info */}
      {entry.reviewedBy && entry.reviewedAt && (
        <div className="mt-3 border-t border-white/10 pt-3 text-xs text-gray-500">
          Reviewed {formatDate(entry.reviewedAt)} by Admin
        </div>
      )}
    </motion.div>
  )
}

/**
 * Moderation Queue Component
 *
 * Client component for displaying and moderating entries.
 */

'use client'

import { useState } from 'react'
import { ModerationCard } from '@/components/admin/moderation-card'
import type { GuestbookEntryWithDetails } from '@/lib/actions/admin/guestbook-moderation'
import { EntryStatus } from '@prisma/client'

interface Props {
  entries: GuestbookEntryWithDetails[]
  initialFilter?: EntryStatus
}

export function ModerationQueue({ entries: initialEntries, initialFilter }: Props) {
  const [entries, setEntries] = useState(initialEntries)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleUpdate = async () => {
    setIsRefreshing(true)
    // Trigger a router refresh
    window.location.reload()
  }

  const filteredEntries = initialFilter
    ? entries.filter((e) => e.status === initialFilter)
    : entries

  return (
    <div>
      {filteredEntries.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-white/5 py-12 text-center">
          <p className="text-gray-400">No entries found</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredEntries.map((entry) => (
            <ModerationCard key={entry.id} entry={entry} onUpdate={handleUpdate} />
          ))}
        </div>
      )}
    </div>
  )
}

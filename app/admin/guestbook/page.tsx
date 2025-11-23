/**
 * Admin Guestbook Moderation Page
 *
 * Moderate guestbook entries with filtering by status.
 */

import { getGuestbookEntriesForAdmin } from '@/lib/actions/admin/guestbook-moderation'
import { ModerationQueue } from './moderation-queue'
import { EntryStatus } from '@prisma/client'

export const dynamic = 'force-dynamic'

interface Props {
  searchParams: {
    filter?: EntryStatus
  }
}

export default async function AdminGuestbookPage({ searchParams }: Props) {
  const filter = searchParams.filter
  const response = await getGuestbookEntriesForAdmin(filter)
  const entries = response.data || []

  const stats = {
    all: entries.length,
    pending: entries.filter((e) => e.status === 'PENDING').length,
    approved: entries.filter((e) => e.status === 'APPROVED').length,
    rejected: entries.filter((e) => e.status === 'REJECTED').length,
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-playfair text-3xl font-bold text-white">
          Guestbook Moderation
        </h1>
        <p className="mt-2 text-gray-400">
          Review and moderate guestbook entries
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 flex gap-2 border-b border-white/10">
        <TabButton
          href="/admin/guestbook"
          label="All"
          count={stats.all}
          isActive={!filter}
        />
        <TabButton
          href="/admin/guestbook?filter=PENDING"
          label="Pending"
          count={stats.pending}
          isActive={filter === 'PENDING'}
        />
        <TabButton
          href="/admin/guestbook?filter=APPROVED"
          label="Approved"
          count={stats.approved}
          isActive={filter === 'APPROVED'}
        />
        <TabButton
          href="/admin/guestbook?filter=REJECTED"
          label="Rejected"
          count={stats.rejected}
          isActive={filter === 'REJECTED'}
        />
      </div>

      {/* Moderation Queue */}
      <ModerationQueue entries={entries} initialFilter={filter} />
    </div>
  )
}

function TabButton({
  href,
  label,
  count,
  isActive,
}: {
  href: string
  label: string
  count: number
  isActive: boolean
}) {
  return (
    <a
      href={href}
      className={`inline-flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
        isActive
          ? 'border-purple-500 text-white'
          : 'border-transparent text-gray-400 hover:text-white'
      }`}
    >
      {label}
      <span
        className={`rounded-full px-2 py-0.5 text-xs ${
          isActive ? 'bg-purple-500/20 text-purple-300' : 'bg-white/10 text-gray-400'
        }`}
      >
        {count}
      </span>
    </a>
  )
}

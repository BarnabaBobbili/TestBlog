/**
 * Guestbook Page
 *
 * Features:
 * - Chat-style interface for messages
 * - Auth-gated form with Clerk
 * - Optimistic UI updates
 * - Staggered animations with Framer Motion
 */

import { Suspense } from 'react'
import { SignInButton, SignedIn, SignedOut, UserButton } from '@clerk/nextjs'
import { currentUser } from '@clerk/nextjs/server'
import { getGuestbookEntries } from '@/lib/actions/guestbook'
import { GuestbookForm } from './guestbook-form'
import { GuestbookEntries } from './guestbook-entries'
import { Skeleton } from '@/components/ui/skeleton'

export const revalidate = 0 // Always fresh

export default async function GuestbookPage() {
  const user = await currentUser()
  const entriesResponse = await getGuestbookEntries()
  const entries = entriesResponse.data || []

  return (
    <div className="container mx-auto max-w-4xl px-4">
      <header className="mb-12">
        <h1 className="font-playfair mb-4 text-5xl font-bold text-white md:text-6xl">
          Guestbook
        </h1>
        <p className="text-xl text-gray-300">
          Leave a message and share your thoughts!
        </p>
      </header>

      {/* Auth Section */}
      <div className="mb-8 rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-lg">
        <SignedOut>
          <div className="text-center">
            <p className="mb-4 text-gray-300">
              Sign in to leave a message in the guestbook.
            </p>
            <SignInButton mode="modal">
              <button className="rounded-lg bg-purple-600 px-6 py-3 font-medium text-white transition-colors hover:bg-purple-700">
                Sign In
              </button>
            </SignInButton>
          </div>
        </SignedOut>

        <SignedIn>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <UserButton />
              <div>
                <p className="text-sm font-medium text-white">
                  {user?.firstName || 'User'}
                </p>
                <p className="text-xs text-gray-400">
                  {user?.emailAddresses[0]?.emailAddress}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <GuestbookForm
              defaultName={user?.firstName || user?.username || 'Anonymous'}
            />
          </div>
        </SignedIn>
      </div>

      {/* Entries List */}
      <div className="space-y-4">
        <h2 className="font-playfair text-2xl font-semibold text-white">
          Messages ({entries.length})
        </h2>

        <Suspense fallback={<GuestbookSkeleton />}>
          <GuestbookEntries entries={entries} />
        </Suspense>
      </div>
    </div>
  )
}

function GuestbookSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-lg border border-white/10 bg-white/5 p-4">
          <div className="mb-2 flex items-center gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-16 w-full" />
        </div>
      ))}
    </div>
  )
}

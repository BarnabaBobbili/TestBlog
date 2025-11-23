/**
 * Unauthorized Page
 *
 * Shown when a user tries to access admin routes without proper permissions.
 */

import Link from 'next/link'
import { ShieldAlert } from 'lucide-react'

export default function UnauthorizedPage() {
  return (
    <div className="container mx-auto flex min-h-screen max-w-2xl items-center justify-center px-4">
      <div className="text-center">
        <div className="mb-6 flex justify-center">
          <div className="rounded-full bg-red-500/10 p-6">
            <ShieldAlert className="h-16 w-16 text-red-500" aria-hidden="true" />
          </div>
        </div>

        <h1 className="font-playfair mb-4 text-4xl font-bold text-white">
          Access Denied
        </h1>

        <p className="mb-8 text-lg text-gray-300">
          You don't have permission to access this page.
          <br />
          Admin privileges are required.
        </p>

        <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="rounded-lg bg-purple-600 px-6 py-3 font-medium text-white transition-colors hover:bg-purple-700"
          >
            Go to Home
          </Link>

          <Link
            href="/guestbook"
            className="rounded-lg border border-white/20 bg-white/5 px-6 py-3 font-medium text-white transition-colors hover:bg-white/10"
          >
            Visit Guestbook
          </Link>
        </div>

        <p className="mt-8 text-sm text-gray-500">
          If you believe this is an error, please contact the site administrator.
        </p>
      </div>
    </div>
  )
}

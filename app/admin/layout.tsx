/**
 * Admin Layout
 *
 * Root layout for admin dashboard.
 * Includes sidebar navigation and header.
 */

import { currentUser } from '@clerk/nextjs/server'
import { UserButton } from '@clerk/nextjs'
import { requireAdmin } from '@/lib/auth/check-admin'
import { SidebarNav } from '@/components/admin/sidebar-nav'
import { ToastProvider } from '@/components/admin/toast-provider'
import { redirect } from 'next/navigation'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Require admin access
  try {
    await requireAdmin()
  } catch (error) {
    redirect('/unauthorized')
  }

  const user = await currentUser()

  return (
    <div className="min-h-screen bg-background">
      {/* Toast notifications */}
      <ToastProvider />

      {/* Sidebar */}
      <SidebarNav />

      {/* Main Content */}
      <div className="pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-black/40 backdrop-blur-lg">
          <div className="flex h-16 items-center justify-between px-8">
            <div>
              <h1 className="text-lg font-semibold text-white">Admin Dashboard</h1>
              <p className="text-sm text-gray-400">Manage your content and analytics</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-white">
                  {user?.firstName || 'Admin'}
                </p>
                <p className="text-xs text-gray-400">Administrator</p>
              </div>
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  )
}

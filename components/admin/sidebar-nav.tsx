/**
 * Admin Sidebar Navigation
 *
 * Glassmorphism sidebar with navigation links.
 * Maintains design consistency with main site.
 */

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  BookOpen,
  MessageSquare,
  BarChart3,
  Settings,
  Home,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  {
    href: '/admin/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    href: '/admin/blog',
    label: 'Blog Posts',
    icon: BookOpen,
  },
  {
    href: '/admin/guestbook',
    label: 'Guestbook',
    icon: MessageSquare,
  },
  {
    href: '/admin/analytics',
    label: 'Analytics',
    icon: BarChart3,
  },
  {
    href: '/admin/settings',
    label: 'Settings',
    icon: Settings,
  },
]

export function SidebarNav() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-white/10 bg-black/40 backdrop-blur-lg">
      {/* Logo / Brand */}
      <div className="border-b border-white/10 p-6">
        <Link href="/admin/dashboard" className="flex items-center gap-2">
          <div className="rounded-lg bg-purple-600 p-2">
            <LayoutDashboard className="h-5 w-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-semibold text-white">Admin Panel</h2>
            <p className="text-xs text-gray-400">Content Management</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="space-y-1 p-4" role="navigation" aria-label="Admin navigation">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group relative flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-white/10 text-white'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{item.label}</span>

              {/* Active indicator */}
              {isActive && (
                <motion.div
                  layoutId="activeAdminNav"
                  className="absolute inset-0 rounded-lg bg-white/10"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Back to Site */}
      <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 p-4">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span>Back to Site</span>
        </Link>
      </div>
    </aside>
  )
}

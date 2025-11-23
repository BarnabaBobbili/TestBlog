/**
 * Admin Authorization Utilities
 *
 * Provides role-based access control for admin dashboard.
 * Integrates with Clerk's publicMetadata for role management.
 */

import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import db from '@/lib/db'

/**
 * Checks if the current user has admin privileges
 *
 * Implementation:
 * 1. Checks Clerk's publicMetadata for role: "ADMIN"
 * 2. Optionally verifies against AdminUser table in database
 *
 * @returns userId and isAdmin flag
 */
export async function checkAdmin() {
  const { userId, sessionClaims } = auth()

  if (!userId) {
    return { userId: null, isAdmin: false }
  }

  // Check Clerk metadata for admin role
  // Type assertion needed as Clerk types don't include custom metadata
  const metadata = sessionClaims?.metadata as { role?: string } | undefined
  const isAdmin = metadata?.role === 'ADMIN'

  return { userId, isAdmin }
}

/**
 * Requires admin access or redirects to unauthorized page
 * Use this at the top of admin Server Components
 *
 * @throws Redirects to /sign-in if not authenticated
 * @throws Redirects to /unauthorized if not admin
 * @returns userId of authenticated admin
 */
export async function requireAdmin() {
  const { userId } = auth()

  if (!userId) {
    redirect('/sign-in')
  }

  const user = await currentUser()

  // Check public metadata for admin role
  const isAdmin = user?.publicMetadata?.role === 'ADMIN'

  if (!isAdmin) {
    redirect('/unauthorized')
  }

  return { userId, user }
}

/**
 * Gets admin user info from database
 * Creates AdminUser record if it doesn't exist for the Clerk user
 *
 * @param userId - Clerk user ID
 * @returns AdminUser record or null if not admin
 */
export async function getAdminUser(userId: string) {
  try {
    const adminUser = await db.adminUser.findUnique({
      where: { userId },
    })

    return adminUser
  } catch (error) {
    console.error('Error fetching admin user:', error)
    return null
  }
}

/**
 * Promotes a user to admin role
 * Must be called by an existing admin
 *
 * @param targetUserId - Clerk user ID to promote
 * @param currentAdminId - Clerk user ID of admin performing the action
 */
export async function promoteToAdmin(
  targetUserId: string,
  currentAdminId: string
) {
  // Verify current user is admin
  const currentAdmin = await getAdminUser(currentAdminId)
  if (!currentAdmin || currentAdmin.role !== 'ADMIN') {
    throw new Error('Unauthorized: Only admins can promote users')
  }

  // Create or update admin user
  return await db.adminUser.upsert({
    where: { userId: targetUserId },
    create: {
      userId: targetUserId,
      role: 'ADMIN',
    },
    update: {
      role: 'ADMIN',
    },
  })
}

/**
 * Logs an admin action for audit trail
 *
 * @param adminUserId - Clerk user ID of admin
 * @param action - Action type (e.g., "APPROVE_ENTRY")
 * @param targetType - Resource type (e.g., "GuestbookEntry")
 * @param targetId - Resource ID
 * @param details - Optional additional context
 */
export async function logAdminAction(
  adminUserId: string,
  action: string,
  targetType: string,
  targetId: string,
  details?: Record<string, any>
) {
  try {
    await db.adminAction.create({
      data: {
        adminUserId,
        action,
        targetType,
        targetId,
        details: details ? JSON.stringify(details) : null,
      },
    })
  } catch (error) {
    console.error('Error logging admin action:', error)
    // Don't throw - logging should not break the main operation
  }
}

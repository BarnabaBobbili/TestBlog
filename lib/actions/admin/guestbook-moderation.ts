/**
 * Server Actions: Guestbook Moderation
 *
 * Admin operations for managing guestbook entries.
 * All actions require admin authentication.
 */

'use server'

import { requireAdmin, logAdminAction } from '@/lib/auth/check-admin'
import db from '@/lib/db'
import { handleActionError, type ActionResponse } from '@/lib/utils/errors'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { EntryStatus } from '@prisma/client'

// Validation schemas
const ModerateEntrySchema = z.object({
  entryId: z.string(),
  action: z.enum(['APPROVE', 'REJECT']),
  adminNotes: z.string().optional(),
})

const BulkModerateSchema = z.object({
  entryIds: z.array(z.string()),
  action: z.enum(['APPROVE', 'REJECT', 'DELETE']),
})

export type GuestbookEntryWithDetails = {
  id: string
  message: string
  authorName: string
  userId: string
  createdAt: Date
  status: EntryStatus
  adminNotes: string | null
  reviewedBy: string | null
  reviewedAt: Date | null
}

/**
 * Fetches guestbook entries with optional status filter
 *
 * @param filter - Optional status filter (PENDING, APPROVED, REJECTED)
 * @returns ActionResponse with array of entries
 */
export async function getGuestbookEntriesForAdmin(
  filter?: EntryStatus
): Promise<ActionResponse<GuestbookEntryWithDetails[]>> {
  try {
    await requireAdmin()

    const entries = await db.guestbookEntry.findMany({
      where: filter ? { status: filter } : undefined,
      orderBy: { createdAt: 'desc' },
    })

    return {
      success: true,
      data: entries,
    }
  } catch (error) {
    return handleActionError(error)
  }
}

/**
 * Moderates a single guestbook entry
 *
 * @param formData - Form containing entryId, action, and optional adminNotes
 * @returns ActionResponse with updated entry
 */
export async function moderateGuestbookEntry(
  formData: FormData
): Promise<ActionResponse<GuestbookEntryWithDetails>> {
  try {
    const { userId } = await requireAdmin()

    // Parse and validate input
    const rawData = {
      entryId: formData.get('entryId'),
      action: formData.get('action'),
      adminNotes: formData.get('adminNotes') || undefined,
    }

    const validatedData = ModerateEntrySchema.parse(rawData)

    // Update entry status
    const updatedEntry = await db.guestbookEntry.update({
      where: { id: validatedData.entryId },
      data: {
        status: validatedData.action === 'APPROVE' ? 'APPROVED' : 'REJECTED',
        adminNotes: validatedData.adminNotes,
        reviewedBy: userId,
        reviewedAt: new Date(),
        // Also update isVisible for backward compatibility
        isVisible: validatedData.action === 'APPROVE',
      },
    })

    // Log admin action
    await logAdminAction(
      userId,
      `${validatedData.action}_ENTRY`,
      'GuestbookEntry',
      validatedData.entryId,
      { adminNotes: validatedData.adminNotes }
    )

    revalidatePath('/admin/guestbook')
    revalidatePath('/guestbook')

    return {
      success: true,
      data: updatedEntry,
    }
  } catch (error) {
    return handleActionError(error)
  }
}

/**
 * Bulk moderation of guestbook entries
 *
 * @param entryIds - Array of entry IDs to moderate
 * @param action - Action to perform (APPROVE, REJECT, DELETE)
 * @returns ActionResponse with count of affected entries
 */
export async function bulkModerateEntries(
  entryIds: string[],
  action: 'APPROVE' | 'REJECT' | 'DELETE'
): Promise<ActionResponse<{ count: number }>> {
  try {
    const { userId } = await requireAdmin()

    // Validate input
    const validatedData = BulkModerateSchema.parse({ entryIds, action })

    let result

    if (validatedData.action === 'DELETE') {
      // Permanently delete entries
      result = await db.guestbookEntry.deleteMany({
        where: {
          id: { in: validatedData.entryIds },
        },
      })
    } else {
      // Update status
      const newStatus = validatedData.action === 'APPROVE' ? 'APPROVED' : 'REJECTED'

      result = await db.guestbookEntry.updateMany({
        where: {
          id: { in: validatedData.entryIds },
        },
        data: {
          status: newStatus,
          reviewedBy: userId,
          reviewedAt: new Date(),
          isVisible: validatedData.action === 'APPROVE',
        },
      })
    }

    // Log bulk action
    await logAdminAction(
      userId,
      `BULK_${validatedData.action}`,
      'GuestbookEntry',
      `multiple:${validatedData.entryIds.length}`,
      { entryIds: validatedData.entryIds }
    )

    revalidatePath('/admin/guestbook')
    revalidatePath('/guestbook')

    return {
      success: true,
      data: { count: result.count },
    }
  } catch (error) {
    return handleActionError(error)
  }
}

/**
 * Permanently deletes a guestbook entry
 *
 * @param entryId - ID of entry to delete
 * @returns ActionResponse
 */
export async function deleteGuestbookEntryPermanently(
  entryId: string
): Promise<ActionResponse> {
  try {
    const { userId } = await requireAdmin()

    await db.guestbookEntry.delete({
      where: { id: entryId },
    })

    await logAdminAction(
      userId,
      'DELETE_ENTRY',
      'GuestbookEntry',
      entryId
    )

    revalidatePath('/admin/guestbook')
    revalidatePath('/guestbook')

    return {
      success: true,
    }
  } catch (error) {
    return handleActionError(error)
  }
}

/**
 * Gets entry statistics for dashboard
 *
 * @returns ActionResponse with entry counts by status
 */
export async function getGuestbookStats(): Promise<
  ActionResponse<{
    total: number
    pending: number
    approved: number
    rejected: number
  }>
> {
  try {
    await requireAdmin()

    const [total, pending, approved, rejected] = await Promise.all([
      db.guestbookEntry.count(),
      db.guestbookEntry.count({ where: { status: 'PENDING' } }),
      db.guestbookEntry.count({ where: { status: 'APPROVED' } }),
      db.guestbookEntry.count({ where: { status: 'REJECTED' } }),
    ])

    return {
      success: true,
      data: { total, pending, approved, rejected },
    }
  } catch (error) {
    return handleActionError(error)
  }
}

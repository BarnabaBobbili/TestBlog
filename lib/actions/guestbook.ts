/**
 * Server Actions: Guestbook
 *
 * Handles guestbook entry creation and retrieval with Zod validation.
 * All actions are protected by Clerk authentication.
 */

'use server'

import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'
import db from '@/lib/db'
import { handleActionError, type ActionResponse } from '@/lib/utils/errors'
import { revalidatePath } from 'next/cache'

// Validation schema for guestbook entries
const GuestbookEntrySchema = z.object({
  message: z
    .string()
    .min(1, 'Message cannot be empty')
    .max(500, 'Message must be less than 500 characters')
    .trim(),
  authorName: z
    .string()
    .min(1, 'Name is required')
    .max(50, 'Name must be less than 50 characters')
    .trim(),
})

export type GuestbookEntry = {
  id: string
  message: string
  authorName: string
  userId: string
  createdAt: Date
}

/**
 * Creates a new guestbook entry
 *
 * @param formData - Form data containing message and authorName
 * @returns ActionResponse with created entry or error
 */
export async function saveGuestbookEntry(
  formData: FormData
): Promise<ActionResponse<GuestbookEntry>> {
  try {
    // Check authentication
    const { userId } = auth()
    if (!userId) {
      return {
        success: false,
        error: 'You must be signed in to post a message',
      }
    }

    // Parse and validate input
    const rawData = {
      message: formData.get('message'),
      authorName: formData.get('authorName'),
    }

    const validatedData = GuestbookEntrySchema.parse(rawData)

    // Create entry in database
    const entry = await db.guestbookEntry.create({
      data: {
        ...validatedData,
        userId,
      },
    })

    // Revalidate the guestbook page to show new entry
    revalidatePath('/guestbook')

    return {
      success: true,
      data: entry,
    }
  } catch (error) {
    return handleActionError(error)
  }
}

/**
 * Fetches all approved guestbook entries for public display
 *
 * @returns ActionResponse with array of entries
 */
export async function getGuestbookEntries(): Promise<
  ActionResponse<GuestbookEntry[]>
> {
  try {
    const entries = await db.guestbookEntry.findMany({
      where: {
        status: 'APPROVED', // Only show approved entries
        isVisible: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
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
 * Deletes a guestbook entry (soft delete)
 * Only the author can delete their own entries
 *
 * @param entryId - ID of the entry to delete
 * @returns ActionResponse
 */
export async function deleteGuestbookEntry(
  entryId: string
): Promise<ActionResponse> {
  try {
    const { userId } = auth()
    if (!userId) {
      return {
        success: false,
        error: 'You must be signed in to delete entries',
      }
    }

    // Verify ownership
    const entry = await db.guestbookEntry.findUnique({
      where: { id: entryId },
    })

    if (!entry) {
      return {
        success: false,
        error: 'Entry not found',
      }
    }

    if (entry.userId !== userId) {
      return {
        success: false,
        error: 'You can only delete your own entries',
      }
    }

    // Soft delete
    await db.guestbookEntry.update({
      where: { id: entryId },
      data: { isVisible: false },
    })

    revalidatePath('/guestbook')

    return {
      success: true,
    }
  } catch (error) {
    return handleActionError(error)
  }
}

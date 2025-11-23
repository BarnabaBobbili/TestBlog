/**
 * Error Handling Utilities
 *
 * Standardized error handling for Server Actions.
 */

import { ZodError } from 'zod'

export type ActionResponse<T = any> = {
  success: boolean
  data?: T
  error?: string
}

/**
 * Handles errors from Server Actions with consistent formatting
 * Returns user-friendly error messages while logging details
 */
export function handleActionError(error: unknown): ActionResponse {
  // Zod validation errors
  if (error instanceof ZodError) {
    const firstError = error.errors[0]
    return {
      success: false,
      error: `Validation error: ${firstError.message}`,
    }
  }

  // Known application errors
  if (error instanceof Error) {
    console.error('Action error:', error.message)
    return {
      success: false,
      error: error.message,
    }
  }

  // Unknown errors
  console.error('Unknown error:', error)
  return {
    success: false,
    error: 'An unexpected error occurred. Please try again.',
  }
}

/**
 * Wraps async Server Actions with error handling
 * Usage: export const myAction = wrapAction(async () => { ... })
 */
export function wrapAction<T>(
  action: () => Promise<ActionResponse<T>>
): () => Promise<ActionResponse<T>> {
  return async () => {
    try {
      return await action()
    } catch (error) {
      return handleActionError(error)
    }
  }
}

/**
 * Guestbook Form Component
 *
 * Client component for submitting guestbook entries.
 * Features optimistic updates and loading states.
 */

'use client'

import { useRef, useTransition } from 'react'
import { saveGuestbookEntry } from '@/lib/actions/guestbook'
import { Button } from '@/components/ui/button'

interface GuestbookFormProps {
  defaultName: string
}

export function GuestbookForm({ defaultName }: GuestbookFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const [isPending, startTransition] = useTransition()

  const handleSubmit = async (formData: FormData) => {
    startTransition(async () => {
      const result = await saveGuestbookEntry(formData)

      if (result.success) {
        formRef.current?.reset()
      } else {
        alert(result.error || 'Failed to save entry')
      }
    })
  }

  return (
    <form ref={formRef} action={handleSubmit} className="space-y-4">
      <input
        type="hidden"
        name="authorName"
        value={defaultName}
      />

      <div>
        <label htmlFor="message" className="mb-2 block text-sm font-medium text-white">
          Your Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={3}
          required
          maxLength={500}
          disabled={isPending}
          placeholder="Share your thoughts..."
          className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
        />
        <p className="mt-1 text-xs text-gray-400">Max 500 characters</p>
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="w-full bg-purple-600 hover:bg-purple-700"
      >
        {isPending ? 'Posting...' : 'Post Message'}
      </Button>
    </form>
  )
}

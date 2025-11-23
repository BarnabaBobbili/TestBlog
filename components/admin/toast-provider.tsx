/**
 * Toast Provider Component
 *
 * Wraps react-hot-toast Toaster with custom styling.
 */

'use client'

import { Toaster } from 'react-hot-toast'

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        // Default options
        duration: 4000,
        style: {
          background: '#1a1a2e',
          color: '#fff',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        },
        // Success
        success: {
          iconTheme: {
            primary: '#10b981',
            secondary: '#fff',
          },
        },
        // Error
        error: {
          iconTheme: {
            primary: '#ef4444',
            secondary: '#fff',
          },
        },
      }}
    />
  )
}

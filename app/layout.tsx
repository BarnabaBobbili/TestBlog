/**
 * Root Layout
 *
 * Configures ClerkProvider, fonts, and global page transitions.
 * Sets up the base HTML structure with accessibility attributes.
 */

import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import { NavDock } from '@/components/layout/nav-dock'
import './globals.css'

export const metadata: Metadata = {
  title: 'Personal Blog & Portfolio',
  description: 'A modern blog and portfolio built with Next.js, Sanity, and Prisma',
  keywords: ['blog', 'portfolio', 'Next.js', 'TypeScript'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: '#a855f7',
          colorBackground: '#0a0a1a',
          colorInputBackground: '#1a1a2e',
          colorText: '#ffffff',
          fontFamily: 'Inter, system-ui, sans-serif',
        },
      }}
    >
      <html lang="en">
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap"
            rel="stylesheet"
          />
        </head>
        <body className="antialiased" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
          {/* Mesh gradient background */}
          <div className="mesh-gradient fixed inset-0 -z-10" />

          {/* Main content */}
          <main className="min-h-screen pb-32 pt-8">
            {children}
          </main>

          {/* Navigation dock */}
          <NavDock />
        </body>
      </html>
    </ClerkProvider>
  )
}

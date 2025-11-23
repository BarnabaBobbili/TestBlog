/**
 * Next.js Middleware
 *
 * Protects admin routes and handles authentication.
 * Simplified version for Clerk v5.
 */

import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

// Define protected admin routes
const isAdminRoute = createRouteMatcher(['/admin(.*)'])
const isPublicRoute = createRouteMatcher(['/sign-in', '/sign-up', '/', '/blog(.*)', '/about', '/guestbook'])

export default clerkMiddleware(async (auth, req) => {
  // Check if this is an admin route
  if (isAdminRoute(req)) {
    const { userId } = await auth()

    // Redirect to sign-in if not authenticated
    if (!userId) {
      const signInUrl = new URL('/sign-in', req.url)
      signInUrl.searchParams.set('redirect_url', req.url)
      return NextResponse.redirect(signInUrl)
    }

    // Note: Full admin role checking happens in requireAdmin() on the server
    // Middleware just ensures user is authenticated
  }
})

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}

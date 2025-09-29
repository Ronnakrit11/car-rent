import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Only apply middleware to dashboard routes
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    // In a real application, you would check for a valid session token
    // For this simple implementation, we'll let the client-side handle auth
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*'
  ]
}

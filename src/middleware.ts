import { createMiddlewareSupabaseClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  await createMiddlewareSupabaseClient({ req, res })
  return res
}

export const config = {
  matcher: ['/dashboard/:path*'],
}
